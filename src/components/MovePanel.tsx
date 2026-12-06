import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Flag,
  Lightbulb,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  GameAnalysis,
  getClassificationColor,
  getClassificationGlyph,
} from '../engine/analysis';
import { GameResult, Move, Side } from '../engine/wolfSheepEngine';
import { Translations } from '../i18n/translations';
import { ClockBox } from './ClockBox';

interface PlayerInfo {
  name: string;
  side: Side;
  subtitle?: string;
}

interface MovePanelProps {
  topPlayer: PlayerInfo;
  bottomPlayer: PlayerInfo;
  topClockSeconds: number;
  bottomClockSeconds: number;
  unlimitedClock: boolean;
  activeTurn: Side;
  isGameRunning: boolean;
  moves: Move[];
  viewPly: number;
  result: GameResult | null;
  statusBanner: string;
  isBotThinking: boolean;
  hasPremove: boolean;
  canUndo: boolean;
  analysis: GameAnalysis | null;
  isAnalyzing: boolean;
  t: Translations;
  onJumpToPly: (ply: number) => void;
  onFlipBoard: () => void;
  onUndo: () => void;
  onHint: () => void;
  onResign: () => void;
  onRematch: () => void;
  onOpenNewGame: () => void;
  onRequestAnalysis: () => void;
}

export const MovePanel: React.FC<MovePanelProps> = ({
  topPlayer,
  bottomPlayer,
  topClockSeconds,
  bottomClockSeconds,
  unlimitedClock,
  activeTurn,
  isGameRunning,
  moves,
  viewPly,
  result,
  statusBanner,
  isBotThinking,
  hasPremove,
  canUndo,
  analysis,
  isAnalyzing,
  t,
  onJumpToPly,
  onFlipBoard,
  onUndo,
  onHint,
  onResign,
  onRematch,
  onOpenNewGame,
  onRequestAnalysis,
}) => {
  const moveListRef = useRef<HTMLDivElement>(null);
  const [confirmResign, setConfirmResign] = useState(false);

  // Auto-scroll move list to bottom when new moves arrive
  useEffect(() => {
    if (moveListRef.current && viewPly === moves.length) {
      moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
    }
  }, [moves.length, viewPly]);

  // Reset resign confirmation when game ends or resets
  useEffect(() => {
    if (result || moves.length === 0) {
      setConfirmResign(false);
    }
  }, [result, moves.length]);

  // Group plies into Lichess-style full-move rows
  const rows: Array<{
    moveNumber: number;
    first?: { move: Move; ply: number };
    second?: { move: Move; ply: number };
  }> = [];

  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      first: { move: moves[i], ply: i + 1 },
      second: moves[i + 1] ? { move: moves[i + 1], ply: i + 2 } : undefined,
    });
  }

  const isTopActive = isGameRunning && !result && activeTurn === topPlayer.side;
  const isBottomActive = isGameRunning && !result && activeTurn === bottomPlayer.side;

  const renderMoveCell = (entry: { move: Move; ply: number }) => {
    const plyInfo = analysis?.plies[entry.ply];
    const glyph = getClassificationGlyph(plyInfo?.classification);
    const glyphColor = getClassificationColor(plyInfo?.classification);

    return (
      <button
        type="button"
        onClick={() => onJumpToPly(entry.ply)}
        className={`flex items-center justify-between px-3 py-1.5 text-left transition-colors ${
          viewPly === entry.ply
            ? 'bg-[#364e67] font-semibold text-white'
            : 'text-[#d0cecb] hover:bg-[#33302c]'
        }`}
      >
        <span>{entry.move.notation}</span>
        {glyph && (
          <span
            style={{ color: glyphColor }}
            className="ml-1 font-sans text-[11px] font-bold"
          >
            {glyph}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex w-full flex-col">
      {/* Top Clock */}
      <div className="flex items-end justify-between">
        <ClockBox
          seconds={topClockSeconds}
          unlimited={unlimitedClock}
          isActive={isTopActive}
          position="top"
        />
        <button
          type="button"
          onClick={onFlipBoard}
          title={t.movePanel.flipBoard}
          aria-label={t.movePanel.flipBoard}
          className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-[3px] bg-[#262421] text-[#9b9996] transition-colors hover:bg-[#33302c] hover:text-white"
        >
          <ArrowUpDown className="h-4 w-4" />
        </button>
      </div>

      {/* Main Lichess Right Card */}
      <div className="flex flex-col overflow-hidden rounded-[3px] rounded-tl-none rounded-bl-none bg-[#262421] shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
        {/* Top Player Row */}
        <div className="flex items-center justify-between border-b border-[#33302c] px-3 py-2.5 text-[14px]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                topPlayer.side === 'sheep'
                  ? 'border-[#d4d4d4] bg-[#f5f5f5]'
                  : 'border-[#7a7875] bg-[#161512]'
              }`}
              title={
                topPlayer.side === 'sheep' ? t.sides.sheepWhite : t.sides.wolfBlack
              }
            />
            <span className="truncate font-medium text-[#d8d6d3]">
              {topPlayer.name}
            </span>
          </div>
          <span className="shrink-0 text-[12px] text-[#8d8a87]">
            {topPlayer.subtitle ??
              (topPlayer.side === 'sheep' ? t.sides.sheep : t.sides.wolf)}
          </span>
        </div>

        {/* Move History Navigation Bar */}
        <div className="grid grid-cols-5 border-b border-[#33302c] bg-[#2e2b28]">
          <button
            type="button"
            onClick={() => onJumpToPly(0)}
            disabled={viewPly === 0}
            title={t.movePanel.firstPosition}
            aria-label={t.movePanel.firstPosition}
            className="flex h-9 items-center justify-center text-[#9e9c99] transition-colors hover:bg-[#3a3632] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onJumpToPly(Math.max(0, viewPly - 1))}
            disabled={viewPly === 0}
            title={t.movePanel.prevMove}
            aria-label={t.movePanel.prevMove}
            className="flex h-9 items-center justify-center text-[#9e9c99] transition-colors hover:bg-[#3a3632] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onJumpToPly(Math.min(moves.length, viewPly + 1))}
            disabled={viewPly >= moves.length}
            title={t.movePanel.nextMove}
            aria-label={t.movePanel.nextMove}
            className="flex h-9 items-center justify-center text-[#9e9c99] transition-colors hover:bg-[#3a3632] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onJumpToPly(moves.length)}
            disabled={viewPly >= moves.length}
            title={t.movePanel.lastMove}
            aria-label={t.movePanel.lastMove}
            className="flex h-9 items-center justify-center text-[#9e9c99] transition-colors hover:bg-[#3a3632] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onFlipBoard}
            title={t.movePanel.flipBoard}
            aria-label={t.movePanel.flipBoard}
            className="flex h-9 items-center justify-center text-[#9e9c99] transition-colors hover:bg-[#3a3632] hover:text-white"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Algebraic Move List */}
        <div
          ref={moveListRef}
          className="h-[190px] overflow-y-auto bg-[#262421] font-mono text-[13px] tabular-nums lg:h-[230px]"
        >
          {rows.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center font-sans text-[13px] text-[#787572]">
              <span>{t.movePanel.noMoves}</span>
              <span className="mt-1 text-[12px] text-[#63605d]">
                {t.movePanel.noMovesHint}
              </span>
            </div>
          ) : (
            <div className="divide-y divide-[#2d2a27]/60">
              {rows.map((row) => (
                <div
                  key={row.moveNumber}
                  className="grid grid-cols-[44px_1fr_1fr] items-center"
                >
                  <span className="bg-[#2c2a27] py-1.5 text-center text-[12px] text-[#7d7a77]">
                    {row.moveNumber}
                  </span>
                  {row.first ? renderMoveCell(row.first) : <span />}
                  {row.second ? renderMoveCell(row.second) : <span />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Strip */}
        <div className="border-t border-[#33302c] bg-[#262421] px-2 py-2.5">
          {result ? (
            <div className="space-y-2 px-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRematch}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[3px] bg-[#3692e7] px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#2a81d2] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.movePanel.rematch}
                </button>
                <button
                  type="button"
                  onClick={onOpenNewGame}
                  className="flex flex-1 items-center justify-center rounded-[3px] bg-[#36332f] px-3 py-2 text-[13px] font-medium text-[#d8d6d3] transition-colors hover:bg-[#44403b] whitespace-nowrap"
                >
                  {t.movePanel.newGame}
                </button>
              </div>
              {moves.length > 0 && !analysis && (
                <button
                  type="button"
                  onClick={onRequestAnalysis}
                  disabled={isAnalyzing}
                  className="flex w-full items-center justify-center gap-1.5 rounded-[3px] border border-[#3e3b36] bg-[#2c2926] px-3 py-1.5 text-[12.5px] font-medium text-[#9cc962] transition-colors hover:bg-[#383430] disabled:opacity-50"
                >
                  <Activity className="h-3.5 w-3.5" />
                  {t.analysis.requestButton}
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo || isBotThinking}
                title={t.movePanel.undo}
                aria-label={t.movePanel.undo}
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[3px] text-[#9b9996] transition-colors hover:bg-[#35322e] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Undo2 className="h-4 w-4" />
                <span className="text-[12px] font-medium">{t.movePanel.undo}</span>
              </button>

              <button
                type="button"
                onClick={onHint}
                disabled={isBotThinking}
                title={t.movePanel.hintTitle}
                aria-label={t.movePanel.hint}
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[3px] text-[#9b9996] transition-colors hover:bg-[#35322e] hover:text-[#e6c05c] disabled:opacity-30"
              >
                <Lightbulb className="h-4 w-4" />
                <span className="text-[12px] font-medium">{t.movePanel.hint}</span>
              </button>

              {confirmResign ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmResign(false);
                    onResign();
                  }}
                  onMouseLeave={() => setConfirmResign(false)}
                  className="flex h-10 flex-1 items-center justify-center gap-1 rounded-[3px] bg-[#9b2c2c] px-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#b83232] whitespace-nowrap"
                >
                  {t.movePanel.confirm}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResign(true)}
                  disabled={moves.length === 0}
                  title={t.movePanel.resignTitle}
                  aria-label={t.movePanel.resignTitle}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[3px] text-[#9b9996] transition-colors hover:bg-[#35322e] hover:text-[#dc5555] disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <Flag className="h-4 w-4" />
                  <span className="text-[12px] font-medium">{t.movePanel.resign}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Player Row */}
        <div className="flex items-center justify-between border-t border-[#33302c] px-3 py-2.5 text-[14px]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                bottomPlayer.side === 'sheep'
                  ? 'border-[#d4d4d4] bg-[#f5f5f5]'
                  : 'border-[#7a7875] bg-[#161512]'
              }`}
              title={
                bottomPlayer.side === 'sheep' ? t.sides.sheepWhite : t.sides.wolfBlack
              }
            />
            <span className="truncate font-medium text-[#d8d6d3]">
              {bottomPlayer.name}
            </span>
          </div>
          <span className="shrink-0 text-[12px] text-[#8d8a87]">
            {bottomPlayer.subtitle ??
              (bottomPlayer.side === 'sheep' ? t.sides.sheep : t.sides.wolf)}
          </span>
        </div>

        {/* Status Strip */}
        <div
          className={`px-3 py-2 text-center text-[13px] font-medium text-white transition-colors ${
            result
              ? result.winner === 'sheep'
                ? 'bg-[#629924]'
                : 'bg-[#8f3838]'
              : viewPly < moves.length
                ? 'bg-[#366596]'
                : hasPremove
                  ? 'bg-[#63488a]'
                  : 'bg-[#629924]'
          }`}
        >
          {viewPly < moves.length ? (
            <button
              type="button"
              onClick={() => onJumpToPly(moves.length)}
              className="w-full underline decoration-white/60 underline-offset-2 hover:decoration-white"
            >
              {t.movePanel.previewBanner(viewPly, moves.length)}
            </button>
          ) : hasPremove && !result ? (
            <span title={t.movePanel.premoveCancelHint}>
              {t.movePanel.premoveQueued}
            </span>
          ) : (
            <span>{statusBanner}</span>
          )}
        </div>
      </div>

      {/* Bottom Clock */}
      <div className="flex items-start justify-between">
        <ClockBox
          seconds={bottomClockSeconds}
          unlimited={unlimitedClock}
          isActive={isBottomActive}
          position="bottom"
        />
      </div>
    </div>
  );
};
