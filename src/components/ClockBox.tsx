import React from 'react';

interface ClockBoxProps {
  seconds: number;
  unlimited: boolean;
  isActive: boolean;
  position: 'top' | 'bottom';
}

function formatClock(seconds: number): { main: string; tenths?: string } {
  const safe = Math.max(0, seconds);
  if (safe < 20) {
    const mins = Math.floor(safe / 60);
    const secs = Math.floor(safe % 60);
    const tenths = Math.floor((safe % 1) * 10);
    return {
      main: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      tenths: `.${tenths}`,
    };
  }
  const ceilSec = Math.ceil(safe);
  const mins = Math.floor(ceilSec / 60);
  const secs = ceilSec % 60;
  return {
    main: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

export const ClockBox: React.FC<ClockBoxProps> = ({
  seconds,
  unlimited,
  isActive,
  position,
}) => {
  const isLow = !unlimited && seconds <= 15 && seconds > 0;
  const isFlagged = !unlimited && seconds <= 0;

  let bgClass = 'bg-[#262421] text-[#8f8d8a]';
  if (isFlagged) {
    bgClass = 'bg-[#6b2626] text-white';
  } else if (isActive && isLow) {
    bgClass = 'bg-[#692828] text-white';
  } else if (isActive) {
    bgClass = 'bg-[#384722] text-[#f0f0f0]';
  }

  const radiusClass = position === 'top' ? 'rounded-t-[4px]' : 'rounded-b-[4px]';
  const formatted = formatClock(seconds);

  return (
    <div
      className={`inline-flex items-baseline justify-center px-4 py-2 font-mono text-[2rem] leading-none font-normal tracking-tight tabular-nums shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-colors duration-150 sm:text-[2.3rem] ${bgClass} ${radiusClass}`}
    >
      {unlimited ? (
        <span className="px-4 text-[1.9rem] opacity-75">∞</span>
      ) : (
        <>
          <span>{formatted.main}</span>
          {formatted.tenths && (
            <span className="text-[1.25rem] opacity-85">{formatted.tenths}</span>
          )}
        </>
      )}
    </div>
  );
};
