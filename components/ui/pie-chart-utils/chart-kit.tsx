import * as React from 'react';
import { cn } from '../../../lib/utils';

export const CHART_COLORS = [
  '#960d32', // Meeticulous Maroon
  '#3d0516', // Deep Ink Maroon
  '#e0506f', // Rose
  '#ff9fb0', // Pink
  '#7a0a28', // Dark Maroon
  '#d65a79', // Soft Rose
  '#b8224c', // Crimson
  '#d9c4c0', // Warm Neutral
] as const;

export const BROWSER_SHARE = [
  { name: 'Signed up', value: 13 },
  { name: 'Onboarded', value: 12 },
  { name: 'Listed', value: 8 },
  { name: 'Shared link', value: 7 },
  { name: 'Paid booking', value: 4 },
  { name: 'Activated (2+)', value: 3 },
];

export const HOVER_TRANSITION = 'opacity 160ms ease, transform 160ms ease';

export function markOpacity(activeName: string | null | undefined, itemName: string): number {
  if (!activeName) return 1;
  return activeName === itemName ? 1 : 0.38;
}

export function useChartId(prefix: string): string {
  const reactId = React.useId().replace(/:/g, '');
  return `${prefix}-${reactId}`;
}

export function useChartMotion() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return {
    isAnimationActive: !reduced,
    animationDuration: reduced ? 0 : 900,
  };
}

export function ChartFrame({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('w-full', className)}>{children}</div>;
}

export function ChartPlotSurface({
  className,
  height = 260,
  children,
}: {
  className?: string;
  height?: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn('relative w-full min-w-0', className)}
      style={{ height: `${height}px` }}
    >
      {children}
    </div>
  );
}

export function ChartLegend({
  items,
  activeName,
  onSelect,
  className,
}: {
  items: { label: string; color: string; value?: string | number }[];
  activeName?: string | null;
  onSelect?: (label: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pb-2', className)}>
      {items.map((item) => {
        const isActive = activeName === item.label;
        const faded = activeName && !isActive;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelect?.(item.label)}
            className={cn(
              'inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4d3634] dark:text-[#d9c4c0] transition-opacity',
              onSelect ? 'cursor-pointer hover:text-[#2b0a14] dark:hover:text-white' : 'cursor-default',
              faded ? 'opacity-45' : 'opacity-100',
            )}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/10"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.label}</span>
            {item.value !== undefined && (
              <span className="font-mono font-semibold tabular-nums text-[#2b0a14] dark:text-white">
                {item.value}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ChartLoadingBars({ count = 6 }: { count?: number }) {
  return (
    <div className="flex items-end justify-center gap-3 h-48 px-6 py-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="w-6 rounded-t-md bg-[#f5ecea] dark:bg-[#3a121f]"
          style={{ height: `${32 + ((idx * 19) % 60)}%` }}
        />
      ))}
    </div>
  );
}

export function ChartGlowFilter({ id }: { id: string }) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#960d32" floodOpacity="0.22" />
    </filter>
  );
}

interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: {
    name?: string;
    fill?: string;
    meta?: string;
    percent?: number;
  };
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  valueFormatter?: (value: number | string, name?: string) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#1b070d] px-3 py-2 shadow-lg text-xs text-[#2b0a14] dark:text-[#fbf5f3] min-w-[140px]">
      {label && (
        <div className="font-display font-bold text-[11px] text-[#2b0a14] dark:text-white mb-1 pb-1 border-b border-[#f5ecea] dark:border-[#3a121f]">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const entryName = entry.name ?? entry.payload?.name ?? 'Value';
          const swatch = entry.color ?? entry.payload?.fill ?? '#960d32';
          const rawVal = entry.value ?? 0;
          const displayVal = valueFormatter ? valueFormatter(rawVal, entryName) : String(rawVal);

          return (
            <div key={`${entryName}-${idx}`} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6b524f] dark:text-[#d9c4c0]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: swatch }}
                />
                <span>{entryName}</span>
              </span>
              <span className="font-mono font-bold tabular-nums text-[#2b0a14] dark:text-white">
                {displayVal}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
