import {
  GamePosition,
  Move,
  Side,
  applyMove,
  evaluatePosition,
  getAllLegalMoves,
} from './wolfSheepEngine';

/**
 * Exact, mathematically perfect retrograde tablebase for 8x8 Wolves & Sheep.
 *
 * State space:
 * - Only the 32 dark squares ((row + col) % 2 === 0) are ever reachable.
 * - 4 indistinguishable sheep occupy 4 distinct dark squares: C(32, 4) = 35,960 combinations.
 * - 1 wolf occupies 1 of the 32 dark squares (disjoint from sheep).
 * - Turn: 0 = sheep to move, 1 = wolf to move.
 * - Total slots: 35,960 * 32 * 2 = 2,301,440 (2.3 MB Int8Array).
 *
 * Because sheep only move forward (strictly increasing sum of sheep ranks S in 0..28),
 * the state graph is a strict DAG with zero cycles and zero draws.
 * A single backward DP pass from S = 28 down to S = 0 solves every legal position
 * with exact Distance-To-Mate (DTM) in plies in ~60-120 ms.
 *
 * Encoding per state (from the side-to-move's perspective):
 *   +k (1..127):  side to move WINS in (k - 1) plies (+1 = already won, +2 = wins in 1 ply)
 *   -k (-1..-127): side to move LOSES in (k - 1) plies (-1 = already lost / trapped)
 *    0:           invalid state (wolf overlaps a sheep)
 */

const NUM_SQUARES = 32;
const NUM_COMBS = 35960; // C(32, 4)
const TOTAL_STATES = NUM_COMBS * NUM_SQUARES * 2;

// Binomial coefficients C[n][k] for n in 0..32, k in 0..4
const BINOM: number[][] = Array.from({ length: 33 }, () => [0, 0, 0, 0, 0]);
for (let n = 0; n <= 32; n++) {
  BINOM[n][0] = 1;
  for (let k = 1; k <= 4 && k <= n; k++) {
    BINOM[n][k] = BINOM[n - 1][k - 1] + BINOM[n - 1][k];
  }
}

// Precomputed neighbor lists on the 32 dark squares (sq = row * 4 + (col >> 1))
const WOLF_ADJ: number[][] = Array.from({ length: NUM_SQUARES }, () => []);
const SHEEP_FWD: number[][] = Array.from({ length: NUM_SQUARES }, () => []);

function toDarkSq(row: number, col: number): number {
  return (row << 2) | (col >> 1);
}

for (let sq = 0; sq < NUM_SQUARES; sq++) {
  const row = sq >> 2;
  const col = (sq & 3) * 2 + (row & 1);
  const dirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of dirs) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
      const nsq = toDarkSq(nr, nc);
      WOLF_ADJ[sq].push(nsq);
      if (dr === 1) {
        SHEEP_FWD[sq].push(nsq);
      }
    }
  }
}

function packSheep4(a: number, b: number, c: number, d: number): number {
  // Sort 4 small integers (sorting network: 5 compare-swaps)
  let t: number;
  if (a > b) { t = a; a = b; b = t; }
  if (c > d) { t = c; c = d; d = t; }
  if (a > c) { t = a; a = c; c = t; }
  if (b > d) { t = b; b = d; d = t; }
  if (b > c) { t = b; b = c; c = t; }
  return BINOM[a][1] + BINOM[b][2] + BINOM[c][3] + BINOM[d][4];
}

function positionToStateId(pos: GamePosition): number | null {
  if ((pos.wolf.row + pos.wolf.col) % 2 !== 0) return null;
  if (pos.sheep.length !== 4) return null;

  const wSq = toDarkSq(pos.wolf.row, pos.wolf.col);
  const s0 = toDarkSq(pos.sheep[0].row, pos.sheep[0].col);
  const s1 = toDarkSq(pos.sheep[1].row, pos.sheep[1].col);
  const s2 = toDarkSq(pos.sheep[2].row, pos.sheep[2].col);
  const s3 = toDarkSq(pos.sheep[3].row, pos.sheep[3].col);

  if (
    (pos.sheep[0].row + pos.sheep[0].col) % 2 !== 0 ||
    (pos.sheep[1].row + pos.sheep[1].col) % 2 !== 0 ||
    (pos.sheep[2].row + pos.sheep[2].col) % 2 !== 0 ||
    (pos.sheep[3].row + pos.sheep[3].col) % 2 !== 0
  ) {
    return null;
  }

  const combIdx = packSheep4(s0, s1, s2, s3);
  const turnBit = pos.turn === 'wolf' ? 1 : 0;
  return (((combIdx << 5) | wSq) << 1) | turnBit;
}

let tablebase: Int8Array | null = null;

/**
 * Builds (lazily, once) the complete 2.3M-state exact tablebase via backward DP.
 */
export function ensureTablebase(): Int8Array {
  if (tablebase) return tablebase;

  const tb = new Int8Array(TOTAL_STATES);

  // Group all 35,960 combinations by sum of sheep rows S in 0..28
  const combSheep = new Uint8Array(NUM_COMBS * 4);
  const layerCounts = new Int32Array(29);

  for (let s3 = 3; s3 < 32; s3++) {
    const r3 = s3 >> 2;
    const c3 = BINOM[s3][4];
    for (let s2 = 2; s2 < s3; s2++) {
      const r2 = s2 >> 2;
      const c23 = c3 + BINOM[s2][3];
      for (let s1 = 1; s1 < s2; s1++) {
        const r1 = s1 >> 2;
        const c123 = c23 + BINOM[s1][2];
        for (let s0 = 0; s0 < s1; s0++) {
          const combIdx = c123 + s0; // BINOM[s0][1] === s0
          const base = combIdx << 2;
          combSheep[base] = s0;
          combSheep[base + 1] = s1;
          combSheep[base + 2] = s2;
          combSheep[base + 3] = s3;
          layerCounts[(s0 >> 2) + r1 + r2 + r3]++;
        }
      }
    }
  }

  const layerOffsets = new Int32Array(30);
  for (let s = 0; s < 29; s++) {
    layerOffsets[s + 1] = layerOffsets[s] + layerCounts[s];
  }
  const layerCombs = new Int32Array(NUM_COMBS);
  const cursor = new Int32Array(layerOffsets);

  for (let combIdx = 0; combIdx < NUM_COMBS; combIdx++) {
    const base = combIdx << 2;
    const sumRow =
      (combSheep[base] >> 2) +
      (combSheep[base + 1] >> 2) +
      (combSheep[base + 2] >> 2) +
      (combSheep[base + 3] >> 2);
    layerCombs[cursor[sumRow]++] = combIdx;
  }

  // Backward DP from S = 28 down to S = 0
  for (let sumRow = 28; sumRow >= 0; sumRow--) {
    const start = layerOffsets[sumRow];
    const end = layerOffsets[sumRow + 1];

    // Pass 1: Sheep to move (turn = 0). Children are Wolf to move (turn = 1) in sumRow + 1.
    for (let li = start; li < end; li++) {
      const combIdx = layerCombs[li];
      const base = combIdx << 2;
      const s0 = combSheep[base];
      const s1 = combSheep[base + 1];
      const s2 = combSheep[base + 2];
      const s3 = combSheep[base + 3];
      const sheepMask = (1 << s0) | (1 << s1) | (1 << s2) | (1 << s3);

      // Precompute valid sheep move target combIdx + destination square
      let mCount = 0;
      const mDestSq = [0, 0, 0, 0, 0, 0, 0, 0];
      const mNextComb = [0, 0, 0, 0, 0, 0, 0, 0];

      const fwd0 = SHEEP_FWD[s0];
      for (let i = 0; i < fwd0.length; i++) {
        const ns = fwd0[i];
        if ((sheepMask & (1 << ns)) === 0) {
          mDestSq[mCount] = ns;
          mNextComb[mCount] = packSheep4(ns, s1, s2, s3);
          mCount++;
        }
      }
      const fwd1 = SHEEP_FWD[s1];
      for (let i = 0; i < fwd1.length; i++) {
        const ns = fwd1[i];
        if ((sheepMask & (1 << ns)) === 0) {
          mDestSq[mCount] = ns;
          mNextComb[mCount] = packSheep4(s0, ns, s2, s3);
          mCount++;
        }
      }
      const fwd2 = SHEEP_FWD[s2];
      for (let i = 0; i < fwd2.length; i++) {
        const ns = fwd2[i];
        if ((sheepMask & (1 << ns)) === 0) {
          mDestSq[mCount] = ns;
          mNextComb[mCount] = packSheep4(s0, s1, ns, s3);
          mCount++;
        }
      }
      const fwd3 = SHEEP_FWD[s3];
      for (let i = 0; i < fwd3.length; i++) {
        const ns = fwd3[i];
        if ((sheepMask & (1 << ns)) === 0) {
          mDestSq[mCount] = ns;
          mNextComb[mCount] = packSheep4(s0, s1, s2, ns);
          mCount++;
        }
      }

      const combShift = combIdx << 6;
      for (let w = 0; w < 32; w++) {
        if ((sheepMask & (1 << w)) !== 0) continue;
        const stateId = combShift | (w << 1); // turn = 0

        // Wolf already on rank 1 (sq 0..3) -> Sheep already lost in 0 plies
        if (w < 4) {
          tb[stateId] = -1;
          continue;
        }

        let bestWin = 127; // smallest positive DTM+1
        let bestLoss = 0;  // largest loss DTM+1
        let hasLegal = false;

        for (let m = 0; m < mCount; m++) {
          if (mDestSq[m] === w) continue; // blocked by wolf
          hasLegal = true;
          const childVal = tb[(mNextComb[m] << 6) | (w << 1) | 1];
          if (childVal < 0) {
            // Wolf loses in (-childVal - 1) plies -> Sheep wins in (-childVal) plies
            const cand = -childVal + 1;
            if (cand < bestWin) bestWin = cand;
          } else if (childVal > 0) {
            // Wolf wins in (childVal - 1) plies -> Sheep loses in childVal plies
            const cand = childVal + 1;
            if (cand > bestLoss) bestLoss = cand;
          }
        }

        if (!hasLegal) {
          tb[stateId] = -1;
        } else if (bestWin < 127) {
          tb[stateId] = bestWin;
        } else {
          tb[stateId] = -Math.min(126, bestLoss);
        }
      }
    }

    // Pass 2: Wolf to move (turn = 1). Children are Sheep to move (turn = 0) in the SAME sumRow.
    for (let li = start; li < end; li++) {
      const combIdx = layerCombs[li];
      const base = combIdx << 2;
      const sheepMask =
        (1 << combSheep[base]) |
        (1 << combSheep[base + 1]) |
        (1 << combSheep[base + 2]) |
        (1 << combSheep[base + 3]);

      const combShift = combIdx << 6;
      for (let w = 0; w < 32; w++) {
        if ((sheepMask & (1 << w)) !== 0) continue;
        const stateId = combShift | (w << 1) | 1; // turn = 1

        // Wolf already on rank 1 -> Wolf already won in 0 plies
        if (w < 4) {
          tb[stateId] = 1;
          continue;
        }

        const adj = WOLF_ADJ[w];
        let bestWin = 127;
        let bestLoss = 0;
        let hasLegal = false;

        for (let i = 0; i < adj.length; i++) {
          const nw = adj[i];
          if ((sheepMask & (1 << nw)) !== 0) continue;
          hasLegal = true;
          const childVal = tb[combShift | (nw << 1)]; // turn = 0
          if (childVal < 0) {
            const cand = -childVal + 1;
            if (cand < bestWin) bestWin = cand;
          } else if (childVal > 0) {
            const cand = childVal + 1;
            if (cand > bestLoss) bestLoss = cand;
          }
        }

        if (!hasLegal) {
          tb[stateId] = -1;
        } else if (bestWin < 127) {
          tb[stateId] = bestWin;
        } else {
          tb[stateId] = -Math.min(126, bestLoss);
        }
      }
    }
  }

  tablebase = tb;
  return tb;
}

export interface TablebaseProbeResult {
  /** Winner with optimal play from this position */
  winner: Side;
  /** Exact plies until terminal state under optimal play (0 = already terminal) */
  dtmPlies: number;
  /**
   * Engine-compatible Sheep-perspective score:
   *  Sheep wins in d plies -> +(10000 - d)  (>= 9000, higher = faster win)
   *  Wolf wins in d plies  -> -(10000 - d)  (<= -9000, lower = faster win)
   */
  score: number;
}

/**
 * Probes the exact tablebase for a position.
 */
export function probeTablebase(pos: GamePosition): TablebaseProbeResult | null {
  const id = positionToStateId(pos);
  if (id === null) return null;

  const tb = ensureTablebase();
  const val = tb[id];
  if (val === 0) return null;

  const sideToMoveWins = val > 0;
  const dtmPlies = Math.abs(val) - 1;
  const winner: Side = sideToMoveWins
    ? pos.turn
    : pos.turn === 'sheep'
      ? 'wolf'
      : 'sheep';

  const score = winner === 'sheep' ? 10000 - dtmPlies : -(10000 - dtmPlies);
  return { winner, dtmPlies, score };
}

/**
 * Returns the mathematically optimal move (fastest win when winning,
 * longest resistance when losing) and exact Sheep-perspective score.
 */
export function getPerfectMove(pos: GamePosition): {
  bestMove: Move | null;
  score: number;
  winner: Side;
  dtmPlies: number;
} | null {
  const rootProbe = probeTablebase(pos);
  if (!rootProbe) return null;

  const moves = getAllLegalMoves(pos);
  if (moves.length === 0) {
    return {
      bestMove: null,
      score: rootProbe.score,
      winner: rootProbe.winner,
      dtmPlies: rootProbe.dtmPlies,
    };
  }

  let bestMove = moves[0];
  let bestRank = -Infinity;
  let bestTie = -Infinity;

  for (const m of moves) {
    const nextPos = applyMove(pos, m);
    const child = probeTablebase(nextPos);
    if (!child) continue;

    // Primary: winning > losing; Secondary: fastest win / longest resistance (DTM)
    const moverWins = child.winner === pos.turn;
    const rank = moverWins ? 1000 - child.dtmPlies : -1000 + child.dtmPlies;

    // Tertiary tie-breaker among equal-DTM optimal moves:
    // use static heuristic from mover's perspective for trickier/cleaner play
    const staticScore = evaluatePosition(nextPos);
    const tie = pos.turn === 'sheep' ? staticScore : -staticScore;

    if (rank > bestRank || (rank === bestRank && tie > bestTie)) {
      bestRank = rank;
      bestTie = tie;
      bestMove = m;
    }
  }

  return {
    bestMove,
    score: rootProbe.score,
    winner: rootProbe.winner,
    dtmPlies: rootProbe.dtmPlies,
  };
}
