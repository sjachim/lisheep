import { getPerfectMove } from './tablebase';
import {
  GamePosition,
  Move,
  checkGameResult,
  evaluatePosition,
  sameSquare,
  searchBestMove,
} from './wolfSheepEngine';

export type MoveClassification =
  | 'best'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface PlyAnalysis {
  ply: number;
  evalAfter: number;
  winPercentSheep: number;
  evalBefore?: number;
  bestMoveBefore?: Move | null;
  cpLoss?: number;
  winPercentLoss?: number;
  classification?: MoveClassification;
}

export interface SideAnalysisSummary {
  accuracy: number;
  inaccuracies: number;
  mistakes: number;
  blunders: number;
  avgLoss: number;
  moveCount: number;
}

export interface GameAnalysis {
  plies: PlyAnalysis[];
  sheep: SideAnalysisSummary;
  wolf: SideAnalysisSummary;
}

/**
 * Converts a Sheep-perspective score (either exact tablebase DTM ±(10000 - dtmPlies)
 * or heuristic centipawns) into a smooth [0, 100] graph value for Sheep.
 *
 * For exact tablebase scores:
 *  - Sheep forced win in d plies maps smoothly from 99.5% (d=0) down to ~62% (d=50)
 *  - Wolf forced win in d plies maps smoothly from 0.5% (d=0) up to ~38% (d=50)
 * This keeps the Lichess eval graph informative as the net tightens and shows a dramatic
 * cliff whenever a move flips the game-theoretic winner!
 */
export function scoreToWinPercentSheep(score: number): number {
  if (score >= 9000) {
    const dtm = Math.max(0, 10000 - score);
    if (dtm === 0) return 100;
    return Math.max(60, Math.min(99.5, 99.5 - dtm * 0.78));
  }
  if (score <= -9000) {
    const dtm = Math.max(0, 10000 + score);
    if (dtm === 0) return 0;
    return Math.min(40, Math.max(0.5, 0.5 + dtm * 0.78));
  }
  const clamped = Math.max(-2500, Math.min(2500, score));
  const raw = 50 + 50 * (2 / (1 + Math.exp(-0.0024 * clamped)) - 1);
  return Math.max(0.5, Math.min(99.5, raw));
}

export function classifyMove(
  mover: 'sheep' | 'wolf',
  playedMove: Move,
  bestMove: Move | null,
  evalBefore: number,
  evalAfter: number,
  winPercentLoss: number
): MoveClassification {
  if (
    bestMove &&
    sameSquare(playedMove.from, bestMove.from) &&
    sameSquare(playedMove.to, bestMove.to)
  ) {
    return 'best';
  }

  // Flipping the exact game-theoretic outcome from winning to losing is always a Blunder
  const wasWinning = mover === 'sheep' ? evalBefore >= 9000 : evalBefore <= -9000;
  const nowLosing = mover === 'sheep' ? evalAfter <= -9000 : evalAfter >= 9000;
  if (wasWinning && nowLosing) {
    return 'blunder';
  }

  if (winPercentLoss <= 1.6) return 'best';
  if (winPercentLoss <= 5.5) return 'good';
  if (winPercentLoss <= 11) return 'inaccuracy';
  if (winPercentLoss <= 20) return 'mistake';
  return 'blunder';
}

function moveAccuracyFromWinLoss(winPercentLoss: number): number {
  const loss = Math.max(0, winPercentLoss);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, acc));
}

export function getClassificationGlyph(c?: MoveClassification): string {
  switch (c) {
    case 'inaccuracy':
      return '?!';
    case 'mistake':
      return '?';
    case 'blunder':
      return '??';
    default:
      return '';
  }
}

export function getClassificationColor(c?: MoveClassification): string {
  switch (c) {
    case 'best':
      return '#7ab82d';
    case 'good':
      return '#9bc75b';
    case 'inaccuracy':
      return '#56b4e9';
    case 'mistake':
      return '#e69f00';
    case 'blunder':
      return '#df5353';
    default:
      return '#9b9996';
  }
}

export function evaluateGamePositions(
  history: GamePosition[],
  moves: Move[],
  depth = 6,
  onProgress?: (done: number, total: number) => void
): GameAnalysis {
  const total = history.length;
  const evals: Array<{ score: number; bestMove: Move | null }> = [];

  for (let i = 0; i < total; i++) {
    const pos = history[i];
    const outcome = checkGameResult(pos);
    if (outcome) {
      evals.push({
        score: outcome.winner === 'sheep' ? 10000 : -10000,
        bestMove: null,
      });
    } else {
      const exact = getPerfectMove(pos);
      if (exact) {
        evals.push({
          score: exact.score,
          bestMove: exact.bestMove,
        });
      } else {
        const res = searchBestMove(pos, depth, 0);
        evals.push({
          score: Number.isFinite(res.score) ? res.score : evaluatePosition(pos),
          bestMove: res.bestMove,
        });
      }
    }
    onProgress?.(i + 1, total);
  }

  const plies: PlyAnalysis[] = [];
  const sheepAccs: number[] = [];
  const wolfAccs: number[] = [];
  const sheepLosses: number[] = [];
  const wolfLosses: number[] = [];
  const counts = {
    sheep: { inaccuracies: 0, mistakes: 0, blunders: 0 },
    wolf: { inaccuracies: 0, mistakes: 0, blunders: 0 },
  };

  for (let i = 0; i < total; i++) {
    const evalAfter = evals[i].score;
    const winPercentSheep = scoreToWinPercentSheep(evalAfter);

    if (i === 0) {
      plies.push({
        ply: 0,
        evalAfter,
        winPercentSheep,
      });
      continue;
    }

    const move = moves[i - 1];
    const evalBefore = evals[i - 1].score;
    const bestMoveBefore = evals[i - 1].bestMove;

    const winBeforeMover =
      move.side === 'sheep'
        ? scoreToWinPercentSheep(evalBefore)
        : 100 - scoreToWinPercentSheep(evalBefore);
    const winAfterMover =
      move.side === 'sheep' ? winPercentSheep : 100 - winPercentSheep;

    // Account for the natural 1-ply decrement when making an optimal move:
    // An optimal winning move reduces DTM by 1 ply (raising win% slightly),
    // and an optimal losing move reduces DTM by 1 ply (lowering win% by ~0.78).
    const rawWinLoss = winBeforeMover - winAfterMover;
    const isOptimalMove =
      bestMoveBefore !== null &&
      sameSquare(move.from, bestMoveBefore.from) &&
      sameSquare(move.to, bestMoveBefore.to);

    const winPercentLoss = isOptimalMove ? 0 : Math.max(0, rawWinLoss - 0.8);

    // Express equivalent centipawn-like loss scaled cleanly from winPercentLoss
    const cpLoss = Math.round(winPercentLoss * 8);

    const classification = classifyMove(
      move.side,
      move,
      bestMoveBefore,
      evalBefore,
      evalAfter,
      winPercentLoss
    );

    const acc = moveAccuracyFromWinLoss(winPercentLoss);
    if (move.side === 'sheep') {
      sheepAccs.push(acc);
      sheepLosses.push(cpLoss);
    } else {
      wolfAccs.push(acc);
      wolfLosses.push(cpLoss);
    }

    if (classification === 'inaccuracy') counts[move.side].inaccuracies++;
    else if (classification === 'mistake') counts[move.side].mistakes++;
    else if (classification === 'blunder') counts[move.side].blunders++;

    plies.push({
      ply: i,
      evalAfter,
      winPercentSheep,
      evalBefore,
      bestMoveBefore,
      cpLoss,
      winPercentLoss,
      classification,
    });
  }

  const summarize = (
    accs: number[],
    losses: number[],
    c: { inaccuracies: number; mistakes: number; blunders: number }
  ): SideAnalysisSummary => ({
    accuracy:
      accs.length > 0
        ? Math.round((accs.reduce((a, b) => a + b, 0) / accs.length) * 10) / 10
        : 100,
    inaccuracies: c.inaccuracies,
    mistakes: c.mistakes,
    blunders: c.blunders,
    avgLoss:
      losses.length > 0
        ? Math.round(losses.reduce((a, b) => a + b, 0) / losses.length)
        : 0,
    moveCount: accs.length,
  });

  return {
    plies,
    sheep: summarize(sheepAccs, sheepLosses, counts.sheep),
    wolf: summarize(wolfAccs, wolfLosses, counts.wolf),
  };
}
