import { GameAnalysis, evaluateGamePositions } from './analysis';
import { getPerfectMove } from './tablebase';
import { GamePosition, Move, searchBestMove } from './wolfSheepEngine';

export type EngineWorkerRequest =
  | {
      type: 'search';
      id: number;
      position: GamePosition;
      depth: number;
      noise: number;
      perfect?: boolean;
    }
  | {
      type: 'analyzeGame';
      id: number;
      history: GamePosition[];
      moves: Move[];
      depth: number;
    };

export type EngineWorkerResponse =
  | {
      type: 'searchResult';
      id: number;
      score: number;
      bestMove: Move | null;
    }
  | {
      type: 'analyzeProgress';
      id: number;
      done: number;
      total: number;
    }
  | {
      type: 'analyzeResult';
      id: number;
      analysis: GameAnalysis;
    };

self.onmessage = (event: MessageEvent<EngineWorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'search') {
    if (msg.perfect) {
      const exact = getPerfectMove(msg.position);
      if (exact) {
        const response: EngineWorkerResponse = {
          type: 'searchResult',
          id: msg.id,
          score: exact.score,
          bestMove: exact.bestMove,
        };
        self.postMessage(response);
        return;
      }
    }

    const res = searchBestMove(msg.position, msg.depth, msg.noise);
    const response: EngineWorkerResponse = {
      type: 'searchResult',
      id: msg.id,
      score: res.score,
      bestMove: res.bestMove,
    };
    self.postMessage(response);
    return;
  }

  if (msg.type === 'analyzeGame') {
    const analysis = evaluateGamePositions(
      msg.history,
      msg.moves,
      msg.depth,
      (done, total) => {
        const progress: EngineWorkerResponse = {
          type: 'analyzeProgress',
          id: msg.id,
          done,
          total,
        };
        self.postMessage(progress);
      }
    );
    const response: EngineWorkerResponse = {
      type: 'analyzeResult',
      id: msg.id,
      analysis,
    };
    self.postMessage(response);
  }
};
