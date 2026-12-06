import { GameAnalysis, evaluateGamePositions } from './analysis';
import type { EngineWorkerRequest, EngineWorkerResponse } from './engineWorker';
import { getPerfectMove } from './tablebase';
import { GamePosition, Move, searchBestMove } from './wolfSheepEngine';

interface PendingSearch {
  kind: 'search';
  resolve: (res: { score: number; bestMove: Move | null }) => void;
}

interface PendingAnalysis {
  kind: 'analyze';
  resolve: (analysis: GameAnalysis) => void;
  onProgress?: (done: number, total: number) => void;
}

type PendingTask = PendingSearch | PendingAnalysis;

let workerInstance: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingTask>();

function getWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (!workerInstance) {
    try {
      workerInstance = new Worker(new URL('./engineWorker.ts', import.meta.url), {
        type: 'module',
      });
      workerInstance.onmessage = (event: MessageEvent<EngineWorkerResponse>) => {
        const msg = event.data;
        const task = pending.get(msg.id);
        if (!task) return;

        if (msg.type === 'searchResult' && task.kind === 'search') {
          pending.delete(msg.id);
          task.resolve({ score: msg.score, bestMove: msg.bestMove });
        } else if (msg.type === 'analyzeProgress' && task.kind === 'analyze') {
          task.onProgress?.(msg.done, msg.total);
        } else if (msg.type === 'analyzeResult' && task.kind === 'analyze') {
          pending.delete(msg.id);
          task.resolve(msg.analysis);
        }
      };
      workerInstance.onerror = () => {
        // If worker fails, fall back cleanly on subsequent calls
        workerInstance = null;
      };
    } catch {
      return null;
    }
  }
  return workerInstance;
}

export function searchBestMoveAsync(
  position: GamePosition,
  depth: number,
  noise = 0,
  perfect = false
): Promise<{ score: number; bestMove: Move | null }> {
  const worker = getWorker();
  if (!worker) {
    if (perfect) {
      const exact = getPerfectMove(position);
      if (exact) {
        return Promise.resolve({ score: exact.score, bestMove: exact.bestMove });
      }
    }
    return Promise.resolve(searchBestMove(position, depth, noise));
  }
  const id = nextRequestId++;
  return new Promise((resolve) => {
    pending.set(id, { kind: 'search', resolve });
    const req: EngineWorkerRequest = {
      type: 'search',
      id,
      position,
      depth,
      noise,
      perfect,
    };
    worker.postMessage(req);
  });
}

export function analyzeGameAsync(
  history: GamePosition[],
  moves: Move[],
  depth = 6,
  onProgress?: (done: number, total: number) => void
): Promise<GameAnalysis> {
  const worker = getWorker();
  if (!worker) {
    return Promise.resolve(evaluateGamePositions(history, moves, depth, onProgress));
  }
  const id = nextRequestId++;
  return new Promise((resolve) => {
    pending.set(id, { kind: 'analyze', resolve, onProgress });
    const req: EngineWorkerRequest = { type: 'analyzeGame', id, history, moves, depth };
    worker.postMessage(req);
  });
}
