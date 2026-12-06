export type Side = 'sheep' | 'wolf';

export interface Square {
  row: number; // 0 = rank 1 (bottom for White/Sheep), 7 = rank 8 (top)
  col: number; // 0 = file a, 7 = file h
}

export interface SheepPiece {
  id: number;
  row: number;
  col: number;
}

export interface Move {
  side: Side;
  from: Square;
  to: Square;
  sheepId?: number;
  notation: string;
}

export interface GamePosition {
  wolf: Square;
  sheep: SheepPiece[];
  turn: Side;
}

export type GameResultReason =
  | 'wolf_trapped'
  | 'wolf_reached_rank_1'
  | 'sheep_trapped'
  | 'timeout'
  | 'resignation';

export interface GameResult {
  winner: Side;
  reason: GameResultReason;
}

export type BotDifficulty = 1 | 2 | 3 | 4;

export const BOT_PROFILES: Record<
  BotDifficulty,
  {
    name: string;
    rating: number;
    label: string;
    depth: number;
    noise: number;
    perfect?: boolean;
  }
> = {
  1: { name: 'Stockwolf Lvl 1', rating: 900, label: 'Łatwy', depth: 2, noise: 90 },
  2: { name: 'Stockwolf Lvl 2', rating: 1350, label: 'Średni', depth: 4, noise: 22 },
  3: { name: 'Stockwolf Lvl 3', rating: 1750, label: 'Trudny', depth: 6, noise: 5 },
  4: {
    name: 'Stockwolf Lvl 4',
    rating: 3000,
    label: 'Idealny',
    depth: 0,
    noise: 0,
    perfect: true,
  },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export function isDarkSquare(row: number, col: number): boolean {
  return (row + col) % 2 === 0;
}

export function isValidSquare(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

export function squareToAlgebraic(sq: Square): string {
  return `${FILES[sq.col]}${sq.row + 1}`;
}

export function sameSquare(a: Square, b: Square): boolean {
  return a.row === b.row && a.col === b.col;
}

export function createInitialPosition(
  wolfStartCol: 1 | 3 | 5 | 7 = 3,
  firstTurn: Side = 'sheep'
): GamePosition {
  return {
    wolf: { row: 7, col: wolfStartCol },
    sheep: [
      { id: 0, row: 0, col: 0 }, // a1
      { id: 1, row: 0, col: 2 }, // c1
      { id: 2, row: 0, col: 4 }, // e1
      { id: 3, row: 0, col: 6 }, // g1
    ],
    turn: firstTurn,
  };
}

export function clonePosition(pos: GamePosition): GamePosition {
  return {
    wolf: { ...pos.wolf },
    sheep: pos.sheep.map((s) => ({ ...s })),
    turn: pos.turn,
  };
}

export function isSquareOccupied(pos: GamePosition, row: number, col: number): boolean {
  if (pos.wolf.row === row && pos.wolf.col === col) return true;
  return pos.sheep.some((s) => s.row === row && s.col === col);
}

export function getLegalMovesForSquare(pos: GamePosition, from: Square): Move[] {
  if (pos.turn === 'wolf') {
    if (!sameSquare(pos.wolf, from)) return [];
    const dirs = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];
    const moves: Move[] = [];
    for (const [dr, dc] of dirs) {
      const nr = from.row + dr;
      const nc = from.col + dc;
      if (isValidSquare(nr, nc) && !isSquareOccupied(pos, nr, nc)) {
        const to = { row: nr, col: nc };
        moves.push({
          side: 'wolf',
          from: { ...from },
          to,
          notation: `W${squareToAlgebraic(to)}`,
        });
      }
    }
    return moves;
  } else {
    const piece = pos.sheep.find((s) => s.row === from.row && s.col === from.col);
    if (!piece) return [];
    const dirs = [
      [1, -1],
      [1, 1],
    ];
    const moves: Move[] = [];
    for (const [dr, dc] of dirs) {
      const nr = from.row + dr;
      const nc = from.col + dc;
      if (isValidSquare(nr, nc) && !isSquareOccupied(pos, nr, nc)) {
        const to = { row: nr, col: nc };
        moves.push({
          side: 'sheep',
          from: { ...from },
          to,
          sheepId: piece.id,
          notation: `${squareToAlgebraic(from)}-${squareToAlgebraic(to)}`,
        });
      }
    }
    return moves;
  }
}

export function getAllLegalMoves(pos: GamePosition): Move[] {
  if (pos.turn === 'wolf') {
    return getLegalMovesForSquare(pos, pos.wolf);
  }
  const moves: Move[] = [];
  for (const s of pos.sheep) {
    const pieceMoves = getLegalMovesForSquare(pos, { row: s.row, col: s.col });
    for (const m of pieceMoves) moves.push(m);
  }
  return moves;
}

/**
 * Returns candidate premove destination squares for `side` on `from` while waiting
 * for the opponent's move. Friendly-occupied squares are excluded, while squares
 * currently occupied by the opponent remain eligible because the opponent may vacate them.
 */
export function getPremoveTargetsForSquare(
  pos: GamePosition,
  from: Square,
  side: Side
): Square[] {
  if (side === 'wolf') {
    if (!sameSquare(pos.wolf, from)) return [];
    const dirs = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ];
    const targets: Square[] = [];
    for (const [dr, dc] of dirs) {
      const nr = from.row + dr;
      const nc = from.col + dc;
      if (isValidSquare(nr, nc)) {
        targets.push({ row: nr, col: nc });
      }
    }
    return targets;
  }

  const piece = pos.sheep.find((s) => s.row === from.row && s.col === from.col);
  if (!piece) return [];
  const dirs = [
    [1, -1],
    [1, 1],
  ];
  const targets: Square[] = [];
  for (const [dr, dc] of dirs) {
    const nr = from.row + dr;
    const nc = from.col + dc;
    if (
      isValidSquare(nr, nc) &&
      !pos.sheep.some((s) => s.row === nr && s.col === nc)
    ) {
      targets.push({ row: nr, col: nc });
    }
  }
  return targets;
}

export function applyMove(pos: GamePosition, move: Move): GamePosition {
  const next = clonePosition(pos);
  if (move.side === 'wolf') {
    next.wolf = { ...move.to };
    next.turn = 'sheep';
  } else {
    const target = next.sheep.find(
      (s) => s.row === move.from.row && s.col === move.from.col
    );
    if (target) {
      target.row = move.to.row;
      target.col = move.to.col;
    }
    next.turn = 'wolf';
  }
  return next;
}

export function checkGameResult(pos: GamePosition): GameResult | null {
  // Wolf wins immediately upon reaching rank 1 (row 0)
  if (pos.wolf.row === 0) {
    return { winner: 'wolf', reason: 'wolf_reached_rank_1' };
  }

  // Check if the side to move has any legal moves
  const moves = getAllLegalMoves(pos);
  if (moves.length === 0) {
    if (pos.turn === 'wolf') {
      return { winner: 'sheep', reason: 'wolf_trapped' };
    }
    return { winner: 'wolf', reason: 'sheep_trapped' };
  }

  return null;
}

/**
 * Shortest diagonal distance from Wolf to rank 1 (row 0) using BFS,
 * treating Sheep squares as impassable obstacles.
 * Returns Infinity if Wolf is completely sealed off from rank 1.
 */
export function wolfShortestDistanceToRank1(pos: GamePosition): number {
  if (pos.wolf.row === 0) return 0;

  const blocked = new Uint8Array(64);
  for (const s of pos.sheep) {
    blocked[s.row * 8 + s.col] = 1;
  }

  const visited = new Uint8Array(64);
  const startIdx = pos.wolf.row * 8 + pos.wolf.col;
  visited[startIdx] = 1;

  const queue: number[] = [pos.wolf.row, pos.wolf.col, 0];
  let head = 0;

  const dirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  while (head < queue.length) {
    const r = queue[head++];
    const c = queue[head++];
    const d = queue[head++];

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
      const idx = nr * 8 + nc;
      if (visited[idx] || blocked[idx]) continue;
      if (nr === 0) return d + 1;
      visited[idx] = 1;
      queue.push(nr, nc, d + 1);
    }
  }

  return Infinity;
}

/**
 * Static position evaluation from Sheep's perspective.
 * Positive = advantage for Sheep (White).
 * Negative = advantage for Wolf (Black).
 */
export function evaluatePosition(pos: GamePosition): number {
  if (pos.wolf.row === 0) return -10000;

  const wolfMoves = getLegalMovesForSquare(
    { ...pos, turn: 'wolf' },
    pos.wolf
  ).length;
  if (wolfMoves === 0) return 10000;

  let minSheepRow = 8;
  let maxSheepRow = -1;
  let sumSheepRow = 0;
  let sheepBehindWolf = 0;

  for (const s of pos.sheep) {
    if (s.row < minSheepRow) minSheepRow = s.row;
    if (s.row > maxSheepRow) maxSheepRow = s.row;
    sumSheepRow += s.row;
    if (s.row > pos.wolf.row) sheepBehindWolf++;
  }

  // If Wolf slipped strictly below all 4 sheep, Wolf can march straight to rank 1
  if (pos.wolf.row < minSheepRow) {
    return -5000 + pos.wolf.row * 180;
  }

  const dist = wolfShortestDistanceToRank1(pos);
  let score = 0;

  if (!Number.isFinite(dist)) {
    // Wolf is completely cut off from rank 1! Strong winning advantage for sheep
    score += 1800 + (7 - pos.wolf.row) * -20;
  } else {
    // Further the wolf must travel around the sheep wall, better for sheep
    score += dist * 58;
    score += pos.wolf.row * 34;
  }

  // Penalize high wolf mobility; reward restricting the wolf to 1-2 squares
  score -= wolfMoves * 26;
  if (wolfMoves === 1) score += 90;

  // Sheep want a tight horizontal wall (low row spread)
  const spread = maxSheepRow - minSheepRow;
  score -= spread * 24;

  // Sheep that have marched past the wolf are useless for blocking
  score -= sheepBehindWolf * 145;

  // Gentle reward for advancing the lowest sheep to squeeze space
  score += minSheepRow * 30;
  score += sumSheepRow * 4;

  // Slight bonus for Wolf being near center columns (more maneuvering room)
  const wolfCenterDist = Math.abs(pos.wolf.col - 3.5);
  score += wolfCenterDist * 10;

  return Math.round(score);
}

function positionKey(pos: GamePosition): string {
  // Sort sheep coordinates canonically since sheep are interchangeable
  const coords = pos.sheep
    .map((s) => s.row * 8 + s.col)
    .sort((a, b) => a - b);
  return `${pos.turn === 'sheep' ? 'S' : 'W'}:${pos.wolf.row * 8 + pos.wolf.col}:${coords.join(',')}`;
}

function orderMoves(moves: Move[]): Move[] {
  if (moves.length <= 1) return moves;
  if (moves[0].side === 'wolf') {
    // Wolf prefers moving downward toward rank 1 and toward center
    return [...moves].sort((a, b) => {
      if (a.to.row !== b.to.row) return a.to.row - b.to.row;
      return Math.abs(a.to.col - 3.5) - Math.abs(b.to.col - 3.5);
    });
  }
  // Sheep prefer advancing the lagging (lowest-row) sheep first to keep wall tight
  return [...moves].sort((a, b) => {
    if (a.from.row !== b.from.row) return a.from.row - b.from.row;
    return Math.abs(a.to.col - 3.5) - Math.abs(b.to.col - 3.5);
  });
}

interface SearchResult {
  score: number;
  bestMove: Move | null;
}

export function searchBestMove(
  pos: GamePosition,
  depth: number,
  noise = 0
): SearchResult {
  const tt = new Map<string, { depth: number; score: number }>();

  function alphaBeta(
    current: GamePosition,
    d: number,
    alpha: number,
    beta: number
  ): number {
    const result = checkGameResult(current);
    if (result) {
      return result.winner === 'sheep' ? 10000 + d * 10 : -10000 - d * 10;
    }
    if (d === 0) {
      return evaluatePosition(current);
    }

    const key = positionKey(current);
    const cached = tt.get(key);
    if (cached && cached.depth >= d) {
      return cached.score;
    }

    const moves = orderMoves(getAllLegalMoves(current));

    if (current.turn === 'sheep') {
      let best = -Infinity;
      for (const m of moves) {
        const val = alphaBeta(applyMove(current, m), d - 1, alpha, beta);
        if (val > best) best = val;
        if (best > alpha) alpha = best;
        if (beta <= alpha) break;
      }
      tt.set(key, { depth: d, score: best });
      return best;
    } else {
      let best = Infinity;
      for (const m of moves) {
        const val = alphaBeta(applyMove(current, m), d - 1, alpha, beta);
        if (val < best) best = val;
        if (best < beta) beta = best;
        if (beta <= alpha) break;
      }
      tt.set(key, { depth: d, score: best });
      return best;
    }
  }

  const moves = orderMoves(getAllLegalMoves(pos));
  if (moves.length === 0) {
    return { score: evaluatePosition(pos), bestMove: null };
  }

  let bestMove = moves[0];
  let bestScore = pos.turn === 'sheep' ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  const scoredMoves: Array<{ move: Move; score: number }> = [];

  for (const m of moves) {
    const nextPos = applyMove(pos, m);
    const score = alphaBeta(nextPos, Math.max(0, depth - 1), alpha, beta);
    scoredMoves.push({ move: m, score });

    if (pos.turn === 'sheep') {
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (bestScore > alpha) alpha = bestScore;
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (bestScore < beta) beta = bestScore;
    }
  }

  // Optional human-like imperfection for lower bot levels
  if (noise > 0 && scoredMoves.length > 1) {
    const jittered = scoredMoves.map((entry) => ({
      move: entry.move,
      score: entry.score,
      noisy: entry.score + (Math.random() - 0.5) * 2 * noise,
    }));
    jittered.sort((a, b) =>
      pos.turn === 'sheep' ? b.noisy - a.noisy : a.noisy - b.noisy
    );
    return { score: jittered[0].score, bestMove: jittered[0].move };
  }

  return { score: bestScore, bestMove };
}

/**
 * Formats an engine score (centipawn-like scale) into a Lichess eval label,
 * e.g. "+2.4", "-1.8", or "M3" / "-M2".
 */
export function formatEvalScore(
  score: number,
  labels?: { sheepMate?: string; wolfMate?: string }
): {
  label: string;
  sheepPercent: number;
} {
  if (score >= 9000) {
    const dtmPlies = Math.max(0, 10000 - score);
    if (dtmPlies === 0 || dtmPlies > 120) {
      return { label: labels?.sheepMate ?? 'Owce #', sheepPercent: 100 };
    }
    const movesToMate = Math.ceil(dtmPlies / 2);
    // Smoothly fill bar toward 100% as forced trap gets closer
    const sheepPercent = Math.round(Math.min(99, Math.max(66, 99 - dtmPlies * 0.72)));
    return { label: `+#${movesToMate}`, sheepPercent };
  }
  if (score <= -9000) {
    const dtmPlies = Math.max(0, 10000 + score);
    if (dtmPlies === 0 || dtmPlies > 120) {
      return { label: labels?.wolfMate ?? 'Wilk #', sheepPercent: 0 };
    }
    const movesToMate = Math.ceil(dtmPlies / 2);
    const sheepPercent = Math.round(Math.max(1, Math.min(34, 1 + dtmPlies * 0.72)));
    return { label: `-#${movesToMate}`, sheepPercent };
  }
  const pawns = score / 100;
  const clamped = Math.max(-12, Math.min(12, pawns));
  // Smooth sigmoid-like mapping to 5%..95%
  const sheepPercent = Math.round(50 + (clamped / 12) * 45);
  const sign = pawns > 0 ? '+' : '';
  return {
    label: `${sign}${pawns.toFixed(1)}`,
    sheepPercent: Math.max(4, Math.min(96, sheepPercent)),
  };
}
