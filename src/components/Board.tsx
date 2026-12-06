import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BoardTheme } from '../config/gameConfig';
import {
  MoveClassification,
  getClassificationColor,
  getClassificationGlyph,
} from '../engine/analysis';
import {
  GamePosition,
  Move,
  Side,
  Square,
  getLegalMovesForSquare,
  getPremoveTargetsForSquare,
  isDarkSquare,
  sameSquare,
} from '../engine/wolfSheepEngine';
import { Translations } from '../i18n/translations';
import { SheepPieceSvg, WolfPieceSvg } from './Pieces';

export interface Premove {
  from: Square;
  to: Square;
}

interface Annotation {
  from: Square;
  to: Square;
}

interface BoardProps {
  position: GamePosition;
  theme: BoardTheme;
  flipped: boolean;
  canInteract: boolean;
  canPremove: boolean;
  premoveSide: Side;
  premove: Premove | null;
  showLegalMoves: boolean;
  showCoords: boolean;
  animationsEnabled: boolean;
  lastMove: Move | null;
  lastMoveClassification?: MoveClassification;
  hintMove: Move | null;
  bestMoveArrow?: Move | null;
  t: Translations;
  onMove: (move: Move) => void;
  onSetPremove: (premove: Premove | null) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function squareCenterPercent(sq: Square, flipped: boolean): { x: number; y: number } {
  const vCol = flipped ? 7 - sq.col : sq.col;
  const vRow = flipped ? sq.row : 7 - sq.row;
  return {
    x: vCol * 12.5 + 6.25,
    y: vRow * 12.5 + 6.25,
  };
}

export const Board: React.FC<BoardProps> = ({
  position,
  theme,
  flipped,
  canInteract,
  canPremove,
  premoveSide,
  premove,
  showLegalMoves,
  showCoords,
  animationsEnabled,
  lastMove,
  lastMoveClassification,
  hintMove,
  bestMoveArrow,
  t,
  onMove,
  onSetPremove,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [rightDragStart, setRightDragStart] = useState<Square | null>(null);
  const [dragging, setDragging] = useState<{
    from: Square;
    piece: 'sheep' | 'wolf';
    isPremoveDrag: boolean;
    x: number;
    y: number;
  } | null>(null);

  // Suppress CSS slide transition on direct drag-drop or board flip
  const [suppressAnim, setSuppressAnim] = useState(false);
  const prevFlippedRef = useRef(flipped);

  useLayoutEffect(() => {
    if (prevFlippedRef.current !== flipped) {
      prevFlippedRef.current = flipped;
      setSuppressAnim(true);
      const raf = requestAnimationFrame(() => setSuppressAnim(false));
      return () => cancelAnimationFrame(raf);
    }
  }, [flipped]);

  // Clear selection when position changes
  useEffect(() => {
    setSelectedSquare(null);
    setDragging(null);
  }, [position]);

  const legalMovesFromSelected: Move[] =
    canInteract && selectedSquare
      ? getLegalMovesForSquare(position, selectedSquare)
      : [];

  const premoveTargetsFromSelected: Square[] =
    !canInteract && canPremove && selectedSquare
      ? getPremoveTargetsForSquare(position, selectedSquare, premoveSide)
      : [];

  const getSquareFromClientPoint = (clientX: number, clientY: number): Square | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const vCol = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
    const vRow = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
    return {
      col: flipped ? 7 - vCol : vCol,
      row: flipped ? vRow : 7 - vRow,
    };
  };

  const getPieceAt = (row: number, col: number): 'sheep' | 'wolf' | null => {
    if (position.wolf.row === row && position.wolf.col === col) return 'wolf';
    if (position.sheep.some((s) => s.row === row && s.col === col)) return 'sheep';
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent, row: number, col: number) => {
    // Right mouse button: cancel any queued premove, and start arrow / circle annotation
    if (e.button === 2) {
      e.preventDefault();
      if (premove) {
        onSetPremove(null);
      }
      setRightDragStart({ row, col });
      return;
    }

    if (e.button !== 0) return;

    // Left click clears right-click tactical annotations (authentic Lichess UX)
    if (annotations.length > 0) {
      setAnnotations([]);
    }

    const clickedSq: Square = { row, col };

    // Normal interactive turn
    if (canInteract) {
      if (selectedSquare) {
        const targetMove = legalMovesFromSelected.find((m) => sameSquare(m.to, clickedSq));
        if (targetMove) {
          onMove(targetMove);
          setSelectedSquare(null);
          return;
        }
      }

      const piece = getPieceAt(row, col);
      if (piece && piece === position.turn) {
        const moves = getLegalMovesForSquare(position, clickedSq);
        setSelectedSquare(clickedSq);
        if (moves.length > 0) {
          setDragging({
            from: clickedSq,
            piece,
            isPremoveDrag: false,
            x: e.clientX,
            y: e.clientY,
          });
        }
        return;
      }

      setSelectedSquare(null);
      return;
    }

    // Premove mode during opponent's turn
    if (canPremove) {
      if (selectedSquare) {
        const isValidPremoveDest = premoveTargetsFromSelected.some((sq) =>
          sameSquare(sq, clickedSq)
        );
        if (isValidPremoveDest) {
          onSetPremove({ from: selectedSquare, to: clickedSq });
          setSelectedSquare(null);
          return;
        }
      }

      const piece = getPieceAt(row, col);
      if (piece && piece === premoveSide) {
        const targets = getPremoveTargetsForSquare(position, clickedSq, premoveSide);
        setSelectedSquare(clickedSq);
        if (targets.length > 0) {
          setDragging({
            from: clickedSq,
            piece,
            isPremoveDrag: true,
            x: e.clientX,
            y: e.clientY,
          });
        }
        return;
      }

      // Clicking elsewhere cancels selection and any queued premove
      setSelectedSquare(null);
      if (premove) {
        onSetPremove(null);
      }
    }
  };

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      setDragging((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
    };

    const handleUp = (e: PointerEvent) => {
      const dropSq = getSquareFromClientPoint(e.clientX, e.clientY);
      if (dropSq && !sameSquare(dropSq, dragging.from)) {
        if (dragging.isPremoveDrag) {
          const targets = getPremoveTargetsForSquare(position, dragging.from, premoveSide);
          if (targets.some((sq) => sameSquare(sq, dropSq))) {
            onSetPremove({ from: dragging.from, to: dropSq });
            setSelectedSquare(null);
          }
        } else {
          const moves = getLegalMovesForSquare(position, dragging.from);
          const matched = moves.find((m) => sameSquare(m.to, dropSq));
          if (matched) {
            setSuppressAnim(true);
            onMove(matched);
            setSelectedSquare(null);
            requestAnimationFrame(() => setSuppressAnim(false));
          }
        }
      }
      setDragging(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, position, flipped, premoveSide, onMove, onSetPremove]);

  const handlePointerUpSquare = (e: React.PointerEvent, row: number, col: number) => {
    if (e.button === 2 && rightDragStart) {
      e.preventDefault();
      const endSq: Square = { row, col };
      setAnnotations((prev) => {
        const existsIdx = prev.findIndex(
          (a) => sameSquare(a.from, rightDragStart) && sameSquare(a.to, endSq)
        );
        if (existsIdx >= 0) {
          return prev.filter((_, i) => i !== existsIdx);
        }
        return [...prev, { from: rightDragStart, to: endSq }];
      });
      setRightDragStart(null);
    }
  };

  const renderArrow = (
    from: Square,
    to: Square,
    color: string,
    key: string,
    opacity = 0.78
  ) => {
    const p1 = squareCenterPercent(from, flipped);
    const p2 = squareCenterPercent(to, flipped);

    if (sameSquare(from, to)) {
      return (
        <circle
          key={key}
          cx={p1.x}
          cy={p1.y}
          r={5.3}
          fill="none"
          stroke={color}
          strokeWidth={0.95}
          opacity={opacity}
        />
      );
    }

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) return null;

    const ux = dx / len;
    const uy = dy / len;
    const headLen = 3.6;
    const shaftEndX = p2.x - ux * headLen;
    const shaftEndY = p2.y - uy * headLen;

    const perpX = -uy;
    const perpY = ux;
    const headHalfW = 2.35;

    const tipX = p2.x;
    const tipY = p2.y;
    const base1X = shaftEndX + perpX * headHalfW;
    const base1Y = shaftEndY + perpY * headHalfW;
    const base2X = shaftEndX - perpX * headHalfW;
    const base2Y = shaftEndY - perpY * headHalfW;

    return (
      <g key={key} opacity={opacity}>
        <line
          x1={p1.x + ux * 1.4}
          y1={p1.y + uy * 1.4}
          x2={shaftEndX}
          y2={shaftEndY}
          stroke={color}
          strokeWidth={1.65}
          strokeLinecap="round"
        />
        <polygon
          points={`${tipX},${tipY} ${base1X},${base1Y} ${base2X},${base2Y}`}
          fill={color}
        />
      </g>
    );
  };

  const visualRows = [0, 1, 2, 3, 4, 5, 6, 7];
  const visualCols = [0, 1, 2, 3, 4, 5, 6, 7];

  const badgeGlyph = getClassificationGlyph(lastMoveClassification);
  const badgeColor = getClassificationColor(lastMoveClassification);

  // Build stable piece list for smooth transform-based slide animations
  const renderedPieces: Array<{
    key: string;
    kind: 'sheep' | 'wolf';
    row: number;
    col: number;
  }> = [
    { key: 'wolf', kind: 'wolf', row: position.wolf.row, col: position.wolf.col },
    ...position.sheep.map((s) => ({
      key: `sheep-${s.id}`,
      kind: 'sheep' as const,
      row: s.row,
      col: s.col,
    })),
  ];

  const pieceTransition =
    animationsEnabled && !suppressAnim
      ? 'transform 165ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 100ms ease'
      : 'opacity 100ms ease';

  return (
    <div
      ref={boardRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative aspect-square w-full select-none overflow-hidden rounded-[3px] shadow-[0_3px_14px_rgba(0,0,0,0.55)] touch-none"
      role="grid"
      aria-label={t.board.ariaLabel}
    >
      {/* 8x8 Board Squares */}
      <div className="grid h-full w-full grid-cols-8 grid-rows-8">
        {visualRows.map((vRow) =>
          visualCols.map((vCol) => {
            const row = flipped ? vRow : 7 - vRow;
            const col = flipped ? 7 - vCol : vCol;
            const dark = isDarkSquare(row, col);
            const sq: Square = { row, col };

            const isSelected = selectedSquare !== null && sameSquare(selectedSquare, sq);
            const isLastMove =
              lastMove !== null &&
              (sameSquare(lastMove.from, sq) || sameSquare(lastMove.to, sq));
            const isPremoveSq =
              premove !== null &&
              (sameSquare(premove.from, sq) || sameSquare(premove.to, sq));
            const isLegalTarget = legalMovesFromSelected.some((m) => sameSquare(m.to, sq));
            const isPremoveTarget = premoveTargetsFromSelected.some((dest) =>
              sameSquare(dest, sq)
            );

            let bgColor = dark ? theme.dark : theme.light;
            if (isLastMove) {
              bgColor = dark ? theme.lastDark : theme.lastLight;
            }
            if (isPremoveSq) {
              bgColor = dark ? '#5b4677' : '#7b619e';
            }
            if (isSelected) {
              bgColor = canInteract ? theme.selected : '#69508a';
            }

            const piece = getPieceAt(row, col);
            const isOwnInteractivePiece =
              (canInteract && piece === position.turn) ||
              (!canInteract && canPremove && piece === premoveSide);

            const showRankLabel = showCoords && vCol === 7;
            const showFileLabel = showCoords && vRow === 7;
            const coordColor = dark ? theme.coordOnDark : theme.coordOnLight;

            const showBadgeHere =
              Boolean(badgeGlyph) && lastMove !== null && sameSquare(lastMove.to, sq);

            return (
              <div
                key={`${row}-${col}`}
                onPointerDown={(e) => handlePointerDown(e, row, col)}
                onPointerUp={(e) => handlePointerUpSquare(e, row, col)}
                style={{ backgroundColor: bgColor }}
                className={`relative flex items-center justify-center ${
                  isOwnInteractivePiece || isLegalTarget || isPremoveTarget
                    ? 'cursor-pointer'
                    : 'cursor-default'
                }`}
                role="gridcell"
                aria-label={`${FILES[col]}${row + 1}${
                  piece === 'wolf'
                    ? ` ${t.board.wolfPiece}`
                    : piece === 'sheep'
                      ? ` ${t.board.sheepPiece}`
                      : ''
                }`}
              >
                {/* Lichess legal move target dot & hover wash */}
                {showLegalMoves && isLegalTarget && (
                  <div className="group absolute inset-0 z-10 flex items-center justify-center transition-colors duration-100 hover:bg-[#14551e]/30">
                    <span className="h-[28%] w-[28%] rounded-full bg-[#14551e]/50 transition-transform duration-100 group-hover:scale-0" />
                  </div>
                )}

                {/* Lichess premove target dot */}
                {showLegalMoves && isPremoveTarget && (
                  <div className="group absolute inset-0 z-10 flex items-center justify-center transition-colors duration-100 hover:bg-[#4c2882]/35">
                    <span className="h-[28%] w-[28%] rounded-full bg-[#4c2882]/55 transition-transform duration-100 group-hover:scale-0" />
                  </div>
                )}

                {/* Analysis classification badge on lastMove.to */}
                {showBadgeHere && (
                  <span
                    style={{ backgroundColor: badgeColor }}
                    className="pointer-events-none absolute top-[2px] left-[2px] z-30 flex h-[20px] min-w-[20px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold leading-none text-white shadow-[0_1px_4px_rgba(0,0,0,0.6)]"
                  >
                    {badgeGlyph}
                  </span>
                )}

                {/* Rank coordinate (top-right inside rightmost column, exact Lichess style) */}
                {showRankLabel && (
                  <span
                    style={{ color: coordColor }}
                    className="pointer-events-none absolute top-[2px] right-[3px] z-10 text-[10px] font-bold leading-none sm:text-[11px]"
                  >
                    {row + 1}
                  </span>
                )}

                {/* File coordinate (bottom-left inside bottom row, exact Lichess style) */}
                {showFileLabel && (
                  <span
                    style={{ color: coordColor }}
                    className="pointer-events-none absolute bottom-[2px] left-[3px] z-10 text-[10px] font-bold leading-none sm:text-[11px]"
                  >
                    {FILES[col]}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Animated Piece Layer (GPU-accelerated translate3d for smooth Lichess-style slides) */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {renderedPieces.map((p) => {
          const vCol = flipped ? 7 - p.col : p.col;
          const vRow = flipped ? p.row : 7 - p.row;
          const isDraggingOrigin =
            dragging !== null &&
            dragging.from.row === p.row &&
            dragging.from.col === p.col;

          return (
            <div
              key={p.key}
              style={{
                width: '12.5%',
                height: '12.5%',
                transform: `translate3d(${vCol * 100}%, ${vRow * 100}%, 0)`,
                transition: pieceTransition,
                opacity: isDraggingOrigin ? 0.28 : 1,
              }}
              className="absolute top-0 left-0 flex items-center justify-center will-change-transform"
            >
              <div className="h-[88%] w-[88%]">
                {p.kind === 'sheep' ? <SheepPieceSvg /> : <WolfPieceSvg />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tactical SVG overlay for engine hint, analysis best-move, & right-click arrows */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        {bestMoveArrow &&
          renderArrow(bestMoveArrow.from, bestMoveArrow.to, '#629924', 'best-arrow', 0.8)}
        {hintMove &&
          renderArrow(hintMove.from, hintMove.to, '#3692e7', 'hint-arrow', 0.82)}
        {annotations.map((ann, i) =>
          renderArrow(ann.from, ann.to, '#15781B', `ann-${i}`, 0.78)
        )}
      </svg>

      {/* Dragging ghost piece (fixed viewport overlay) */}
      {dragging && (
        <div
          style={{
            transform: `translate3d(${dragging.x}px, ${dragging.y}px, 0) translate(-50%, -50%)`,
          }}
          className="pointer-events-none fixed top-0 left-0 z-50 h-16 w-16 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] sm:h-20 sm:w-20"
        >
          {dragging.piece === 'sheep' ? <SheepPieceSvg /> : <WolfPieceSvg />}
        </div>
      )}
    </div>
  );
};
