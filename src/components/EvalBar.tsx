import React from 'react';
import { formatEvalScore } from '../engine/wolfSheepEngine';
import { Translations } from '../i18n/translations';

interface EvalBarProps {
  score: number;
  flipped: boolean;
  t: Translations;
}

export const EvalBar: React.FC<EvalBarProps> = ({ score, flipped, t }) => {
  const { label, sheepPercent } = formatEvalScore(score, {
    sheepMate: t.evalBar.sheepMate,
    wolfMate: t.evalBar.wolfMate,
  });
  // White (Sheep) sits at bottom when !flipped, at top when flipped
  const whiteHeight = `${sheepPercent}%`;
  const sheepAhead = score >= 0;

  return (
    <div
      className="relative flex h-full w-[22px] shrink-0 flex-col overflow-hidden rounded-[2px] bg-[#403d39] shadow-[0_2px_8px_rgba(0,0,0,0.45)] select-none"
      title={t.evalBar.title(label)}
      aria-label={t.evalBar.ariaLabel(label)}
    >
      {/* White (Sheep) advantage fill */}
      <div
        style={{ height: whiteHeight }}
        className={`absolute right-0 left-0 bg-[#e6e4e0] transition-[height] duration-300 ease-out ${
          flipped ? 'top-0' : 'bottom-0'
        }`}
      />

      {/* Numeric score label pinned to the winning side */}
      <span
        className={`relative z-10 w-full px-0.5 text-center font-mono text-[9px] font-bold leading-tight tabular-nums ${
          sheepAhead
            ? flipped
              ? 'mt-1 text-[#262421]'
              : 'mt-auto mb-1 text-[#262421]'
            : flipped
              ? 'mt-auto mb-1 text-[#e6e4e0]'
              : 'mt-1 text-[#e6e4e0]'
        }`}
      >
        {label}
      </span>
    </div>
  );
};
