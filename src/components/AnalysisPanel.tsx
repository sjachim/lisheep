import React, { useMemo, useState } from 'react';
import { Activity, ChevronRight, RefreshCw, Sparkles } from 'lucide-react';
import {
  GameAnalysis,
  getClassificationColor,
  getClassificationGlyph,
} from '../engine/analysis';
import { Move, formatEvalScore } from '../engine/wolfSheepEngine';
import { Translations } from '../i18n/translations';

interface AnalysisPanelProps {
  analysis: GameAnalysis | null;
  isAnalyzing: boolean;
  progress: { done: number; total: number } | null;
  moves: Move[];
  viewPly: number;
  sheepName: string;
  wolfName: string;
  t: Translations;
  onRequestAnalysis: () => void;
  onJumpToPly: (ply: number) => void;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({
  analysis,
  isAnalyzing,
  progress,
  moves,
  viewPly,
  sheepName,
  wolfName,
  t,
  onRequestAnalysis,
  onJumpToPly,
}) => {
  const [hoveredPly, setHoveredPly] = useState<number | null>(null);

  const mistakePlies = useMemo(() => {
    if (!analysis) return [];
    return analysis.plies
      .filter(
        (p) =>
          p.classification === 'inaccuracy' ||
          p.classification === 'mistake' ||
          p.classification === 'blunder'
      )
      .map((p) => p.ply);
  }, [analysis]);

  const handleNextMistake = () => {
    if (mistakePlies.length === 0) return;
    const next = mistakePlies.find((ply) => ply > viewPly) ?? mistakePlies[0];
    onJumpToPly(next);
  };

  const evalLabels = {
    sheepMate: t.evalBar.sheepMate,
    wolfMate: t.evalBar.wolfMate,
  };

  // SVG chart dimensions (viewBox coordinates)
  const W = 560;
  const H = 108;
  const midY = H / 2;

  const points = useMemo(() => {
    if (!analysis || analysis.plies.length === 0) return [];
    const n = analysis.plies.length;
    return analysis.plies.map((p, idx) => {
      const x = n === 1 ? W / 2 : (idx / (n - 1)) * W;
      // winPercentSheep = 100 -> y = 4 (top), 50 -> midY, 0 -> H - 4 (bottom)
      const y = 4 + ((100 - p.winPercentSheep) / 100) * (H - 8);
      return { x, y, ply: p };
    });
  }, [analysis]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [points]);

  const sheepAreaPath = useMemo(() => {
    if (points.length < 2) return '';
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x.toFixed(1)} ${midY} L ${first.x.toFixed(1)} ${midY} Z`;
  }, [points, linePath, midY]);

  const inspectedPlyIndex = hoveredPly ?? viewPly;
  const inspectedPly =
    analysis && inspectedPlyIndex >= 0 && inspectedPlyIndex < analysis.plies.length
      ? analysis.plies[inspectedPlyIndex]
      : null;
  const inspectedMove =
    inspectedPlyIndex > 0 ? moves[inspectedPlyIndex - 1] ?? null : null;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!analysis || analysis.plies.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (analysis.plies.length - 1));
    onJumpToPly(idx);
  };

  const handleSvgMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!analysis || analysis.plies.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (analysis.plies.length - 1));
    setHoveredPly(idx);
  };

  return (
    <section className="w-full rounded-[4px] bg-[#262421] shadow-[0_2px_10px_rgba(0,0,0,0.45)] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#33302c] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#7ab82d]" />
          <h2 className="text-[13.5px] font-semibold text-[#e4e2df]">
            {t.analysis.panelTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {analysis && mistakePlies.length > 0 && (
            <button
              type="button"
              onClick={handleNextMistake}
              className="flex items-center gap-1 rounded-[3px] bg-[#35322e] px-2.5 py-1 text-[12px] font-medium text-[#e4e2df] transition-colors hover:bg-[#44403b]"
            >
              <span>{t.analysis.nextMistake}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onRequestAnalysis}
            disabled={isAnalyzing || moves.length === 0}
            className="flex items-center gap-1.5 rounded-[3px] bg-[#3692e7] px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-[#2881d4] disabled:opacity-40"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>
                  {progress
                    ? t.analysis.analyzingProgress(progress.done, progress.total)
                    : '...'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {analysis ? t.analysis.reanalyzeButton : t.analysis.requestButton}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress bar while analyzing */}
      {isAnalyzing && progress && progress.total > 0 && (
        <div className="h-1 w-full bg-[#1b1917]">
          <div
            className="h-full bg-[#7ab82d] transition-[width] duration-150"
            style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
          />
        </div>
      )}

      {/* Body */}
      {!analysis ? (
        <div className="px-4 py-4 text-[13px] text-[#9a9793]">
          {moves.length === 0 ? t.analysis.noMovesToAnalyze : t.analysis.chartTitle}
        </div>
      ) : (
        <div className="space-y-3 p-4">
          {/* Interactive Lichess-style Eval Area Chart */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px] text-[#9b9894]">
              <span>
                {inspectedPlyIndex === 0
                  ? t.analysis.startPos
                  : inspectedMove
                    ? `#${Math.ceil(inspectedPlyIndex / 2)} ${inspectedMove.notation}`
                    : ''}
                {inspectedPly?.classification && (
                  <span
                    className="ml-2 font-semibold"
                    style={{
                      color: getClassificationColor(inspectedPly.classification),
                    }}
                  >
                    {getClassificationGlyph(inspectedPly.classification)}{' '}
                    {t.analysis.classifications[inspectedPly.classification]}
                  </span>
                )}
              </span>
              {inspectedPly && (
                <span className="font-mono font-semibold text-[#e4e2df] tabular-nums">
                  {formatEvalScore(inspectedPly.evalAfter, evalLabels).label}
                </span>
              )}
            </div>

            <div className="relative overflow-hidden rounded-[3px] border border-[#33302c] bg-[#1a1816]">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="block h-[96px] w-full cursor-pointer sm:h-[108px]"
                onClick={handleSvgClick}
                onMouseMove={handleSvgMove}
                onMouseLeave={() => setHoveredPly(null)}
                role="img"
                aria-label={t.analysis.chartTitle}
              >
                <defs>
                  <clipPath id="lisheep-above-mid">
                    <rect x="0" y="0" width={W} height={midY} />
                  </clipPath>
                  <clipPath id="lisheep-below-mid">
                    <rect x="0" y={midY} width={W} height={H - midY} />
                  </clipPath>
                </defs>

                {/* Equal midline */}
                <line
                  x1={0}
                  y1={midY}
                  x2={W}
                  y2={midY}
                  stroke="#3b3834"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />

                {/* Sheep (White) advantage area above midline */}
                {sheepAreaPath && (
                  <path
                    d={sheepAreaPath}
                    fill="#e6e4e0"
                    fillOpacity={0.78}
                    clipPath="url(#lisheep-above-mid)"
                  />
                )}

                {/* Wolf (Dark) advantage area below midline */}
                {sheepAreaPath && (
                  <path
                    d={sheepAreaPath}
                    fill="#5c5852"
                    fillOpacity={0.55}
                    clipPath="url(#lisheep-below-mid)"
                  />
                )}

                {/* Main eval curve */}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#cfcdca"
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                )}

                {/* Inaccuracy / Mistake / Blunder markers */}
                {points.map((pt) => {
                  const cls = pt.ply.classification;
                  if (cls !== 'inaccuracy' && cls !== 'mistake' && cls !== 'blunder') {
                    return null;
                  }
                  return (
                    <circle
                      key={pt.ply.ply}
                      cx={pt.x}
                      cy={pt.y}
                      r={3.5}
                      fill={getClassificationColor(cls)}
                      stroke="#1a1816"
                      strokeWidth={1}
                    />
                  );
                })}

                {/* Active viewPly vertical cursor */}
                {points[viewPly] && (
                  <>
                    <line
                      x1={points[viewPly].x}
                      y1={0}
                      x2={points[viewPly].x}
                      y2={H}
                      stroke="#3692e7"
                      strokeWidth={1.6}
                    />
                    <circle
                      cx={points[viewPly].x}
                      cy={points[viewPly].y}
                      r={4}
                      fill="#3692e7"
                      stroke="#ffffff"
                      strokeWidth={1.2}
                    />
                  </>
                )}

                {/* Hover cursor */}
                {hoveredPly !== null && hoveredPly !== viewPly && points[hoveredPly] && (
                  <line
                    x1={points[hoveredPly].x}
                    y1={0}
                    x2={points[hoveredPly].x}
                    y2={H}
                    stroke="#bababa"
                    strokeOpacity={0.4}
                    strokeWidth={1}
                  />
                )}
              </svg>
            </div>
          </div>

          {/* Current Move Recommendation Strip */}
          {inspectedPly &&
            inspectedPlyIndex > 0 &&
            inspectedPly.bestMoveBefore &&
            inspectedMove &&
            (inspectedPly.classification === 'inaccuracy' ||
              inspectedPly.classification === 'mistake' ||
              inspectedPly.classification === 'blunder') && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#35322e] bg-[#1f1d1a] px-3 py-2 text-[12.5px]">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white"
                    style={{
                      backgroundColor: getClassificationColor(inspectedPly.classification),
                    }}
                  >
                    {getClassificationGlyph(inspectedPly.classification)}
                  </span>
                  <span className="text-[#cfcdca]">
                    {t.analysis.playedMove}:{' '}
                    <strong className="font-mono text-white">
                      {inspectedMove.notation}
                    </strong>
                  </span>
                </div>
                <span className="text-[#9cc962]">
                  {t.analysis.bestMove}:{' '}
                  <strong className="font-mono text-[#b7e37e]">
                    {inspectedPly.bestMoveBefore.notation}
                  </strong>
                </span>
              </div>
            )}

          {/* Two-Column Accuracy & Error Breakdown (Sheep vs Wolf) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                {
                  key: 'sheep',
                  name: sheepName,
                  dotClass: 'bg-[#e6e4e0]',
                  stats: analysis.sheep,
                },
                {
                  key: 'wolf',
                  name: wolfName,
                  dotClass: 'border border-[#8e8b88] bg-[#161512]',
                  stats: analysis.wolf,
                },
              ] as const
            ).map(({ key, name, dotClass, stats }) => (
              <div
                key={key}
                className="rounded-[3px] border border-[#33302c] bg-[#1f1d1a] p-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#2e2b27] pb-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
                    <span className="truncate text-[13px] font-medium text-[#e4e2df]">
                      {name}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-mono text-[16px] font-bold text-white tabular-nums">
                      {stats.accuracy.toFixed(1)}%
                    </span>
                    <span className="ml-1 text-[11px] text-[#8d8a86]">
                      {t.analysis.accuracy}
                    </span>
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-4 gap-1 text-center text-[11.5px]">
                  <div>
                    <div className="font-mono text-[14px] font-semibold text-[#56b4e9] tabular-nums">
                      {stats.inaccuracies}
                    </div>
                    <div className="truncate text-[#8d8a86]">
                      {t.analysis.inaccuracies}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[14px] font-semibold text-[#e69f00] tabular-nums">
                      {stats.mistakes}
                    </div>
                    <div className="truncate text-[#8d8a86]">{t.analysis.mistakes}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[14px] font-semibold text-[#df5353] tabular-nums">
                      {stats.blunders}
                    </div>
                    <div className="truncate text-[#8d8a86]">{t.analysis.blunders}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[14px] font-semibold text-[#cfcdca] tabular-nums">
                      {stats.avgLoss}
                    </div>
                    <div className="truncate text-[#8d8a86]">{t.analysis.acpl}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
