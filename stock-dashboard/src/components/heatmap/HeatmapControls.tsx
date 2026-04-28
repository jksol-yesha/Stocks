import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Maximize2, LayoutGrid } from 'lucide-react';

interface HeatmapControlsProps {
  viewMode: 'sector' | 'market';
  setViewMode: (val: 'sector' | 'market') => void;
  colorScale?: (val: number) => string;
}

export const HeatmapControls: React.FC<HeatmapControlsProps> = ({ viewMode, setViewMode, colorScale }) => {
  const legendSteps = useMemo(
    () => [
      { label: '3%', value: -3 },
      { label: '2%', value: -2 },
      { label: '1%', value: -1 },
      { label: '0%', value: 0 },
      { label: '1%', value: 1 },
      { label: '2%', value: 2 },
      { label: '3%', value: 3 },
    ],
    []
  );

  return (
    <div className="shrink-0 border-t border-white/[0.06] bg-[#060709] px-3 py-2">
      <div className="flex items-end justify-between gap-3">
        {colorScale ? (
          <div className="min-w-0 flex-1">
            <div className="mb-1 grid grid-cols-7 text-[9px] font-medium tracking-[0.03em] text-zinc-500">
              {legendSteps.map((step) => (
                <span key={step.label + step.value} className="text-center">
                  {step.label}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-px rounded-sm bg-[#171a1f] p-px shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
              {legendSteps.map((step) => (
                <div
                  key={step.value}
                  className="h-2"
                  style={{ backgroundColor: colorScale(step.value) }}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex rounded-full border border-white/[0.06] bg-white/[0.03] p-1">
          <button
            onClick={() => setViewMode('sector')}
            className={cn(
              'flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] transition',
              viewMode === 'sector'
                ? 'bg-white/10 text-white'
                : 'text-zinc-500 hover:text-zinc-300'
            )}
          >
            <LayoutGrid size={11} />
            Sectors
          </button>
          <button
            onClick={() => setViewMode('market')}
            className={cn(
              'flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] transition',
              viewMode === 'market'
                ? 'bg-white/10 text-white'
                : 'text-zinc-500 hover:text-zinc-300'
            )}
          >
            <Maximize2 size={11} />
            Market
          </button>
        </div>
      </div>
    </div>
  );
};
