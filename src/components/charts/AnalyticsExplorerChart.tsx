import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FiIcon } from '../common/FiIcon';

export type AnalyticsRange = '24h' | '7d' | '30d' | '90d' | 'mtd' | 'custom';
export type BaseAnalyticsRange = '7d' | '30d' | '90d' | 'mtd';
export type AnalyticsViewMode = 'line' | 'pie' | 'table';

export interface AnalyticsAnnotation {
  /** 0-based index along the plotted points (auto-clamped to range) */
  index: number;
  label: string;
  note: string;
}

export interface AnalyticsSeriesDef {
  key: string;
  label: string;
  color: string;
  unit?: 'currency' | 'count' | 'percent';
  deltaLabel?: string;
  deltaPositive?: boolean;
  /** Values keyed by standard windows; 24h & custom dynamically resample from these */
  values: Record<BaseAnalyticsRange, number[]>;
  /** Optional previous period overlay for comparison */
  previous?: Partial<Record<BaseAnalyticsRange, number[]>>;
  /** Optional explicit total override; otherwise uses latest point for position charts or sum for flow charts */
  aggregateMode?: 'latest' | 'sum';
}

export interface AnalyticsExplorerChartProps {
  title: string;
  subtitle?: string;
  /** Optional legacy prop kept for compatibility; dynamic Date & Time timestamps always power axes & tooltips */
  labelsByRange?: Partial<Record<BaseAnalyticsRange, string[]>>;
  series: AnalyticsSeriesDef[];
  defaultActiveKeys?: string[];
  defaultRange?: AnalyticsRange;
  annotations?: AnalyticsAnnotation[];
  className?: string;
  compactHeader?: boolean;
}

const RANGE_LABELS: { id: AnalyticsRange; label: string }[] = [
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
  { id: '90d', label: '90d' },
  { id: 'mtd', label: 'MTD' },
  { id: 'custom', label: 'Custom' },
];

export function formatAnalyticsValue(
  value: number,
  unit: 'currency' | 'count' | 'percent' = 'currency',
  compact = false
): string {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);

  if (unit === 'percent') {
    return `${sign}${abs.toFixed(1)}%`;
  }

  if (unit === 'currency') {
    if (compact) {
      if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
      if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
      if (abs === 0) return '₹0';
      if (abs < 10) return `${sign}₹${abs.toFixed(2)}`;
      return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
    }
    return `${sign}₹${abs.toLocaleString('en-IN', {
      minimumFractionDigits: abs < 100 && abs % 1 !== 0 ? 2 : 0,
      maximumFractionDigits: 2,
    })}`;
  }

  if (compact && abs >= 1000) {
    return `${sign}${(abs / 1000).toFixed(1)}K`;
  }
  return `${sign}${abs.toLocaleString('en-IN', { maximumFractionDigits: 1 })}`;
}

export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function getDefaultWindowForRange(range: Exclude<AnalyticsRange, 'custom'>): {
  start: Date;
  end: Date;
} {
  const end = new Date();
  end.setSeconds(0, 0);
  const start = new Date(end.getTime());

  if (range === '24h') {
    start.setTime(end.getTime() - 24 * 60 * 60 * 1000);
  } else if (range === '7d') {
    start.setTime(end.getTime() - 6 * 24 * 60 * 60 * 1000);
    start.setHours(9, 0, 0, 0);
  } else if (range === '30d') {
    start.setTime(end.getTime() - 29 * 24 * 60 * 60 * 1000);
    start.setHours(9, 0, 0, 0);
  } else if (range === '90d') {
    start.setTime(end.getTime() - 89 * 24 * 60 * 60 * 1000);
    start.setHours(9, 0, 0, 0);
  } else {
    // MTD
    start.setDate(1);
    start.setHours(9, 0, 0, 0);
    if (start.getTime() >= end.getTime()) {
      start.setTime(end.getTime() - 24 * 60 * 60 * 1000);
    }
  }
  return { start, end };
}

function formatAxisTick(date: Date, spanHours: number): string {
  if (spanHours <= 36) {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
  if (spanHours <= 24 * 14) {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      hour12: true,
    })
      .format(date)
      .replace(',', '');
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatFullDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/** Deterministic linear resampling so custom & 24h windows stay smooth and authentic */
function resampleArray(source: number[], targetLength: number, seedShift = 0): number[] {
  if (source.length === 0) return Array.from({ length: targetLength }, () => 0);
  if (source.length === targetLength) return source.slice();
  if (targetLength <= 1) return [source[source.length - 1] ?? 0];

  const out: number[] = [];
  for (let i = 0; i < targetLength; i++) {
    const pos = (i / (targetLength - 1)) * (source.length - 1);
    const low = Math.floor(pos);
    const high = Math.min(source.length - 1, Math.ceil(pos));
    const frac = pos - low;
    const baseVal = source[low] + (source[high] - source[low]) * frac;
    const wave = seedShift !== 0 ? 1 + Math.sin(i * 1.45 + seedShift) * 0.04 : 1;
    out.push(Math.max(0, Number((baseVal * wave).toFixed(2))));
  }
  return out;
}

export function AnalyticsExplorerChart({
  title,
  subtitle,
  series,
  defaultActiveKeys,
  defaultRange = '30d',
  annotations = [],
  className = '',
  compactHeader = false,
}: AnalyticsExplorerChartProps) {
  const [range, setRange] = useState<AnalyticsRange>(defaultRange);
  const initialWindow = useMemo(() => {
    const base = defaultRange === 'custom' ? '30d' : defaultRange;
    return getDefaultWindowForRange(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [startStr, setStartStr] = useState<string>(() => toDatetimeLocalValue(initialWindow.start));
  const [endStr, setEndStr] = useState<string>(() => toDatetimeLocalValue(initialWindow.end));
  const [viewMode, setViewMode] = useState<AnalyticsViewMode>('line');
  const [comparePrev, setComparePrev] = useState(false);
  const [activeKeys, setActiveKeys] = useState<string[]>(
    defaultActiveKeys && defaultActiveKeys.length > 0
      ? defaultActiveKeys
      : series.map((s) => s.key)
  );
  const [compareA, setCompareA] = useState<string>(series[0]?.key ?? '');
  const [compareB, setCompareB] = useState<string>(series[1]?.key ?? series[0]?.key ?? '');
  const [activePieKey, setActivePieKey] = useState<string | null>(null);
  const [selectedNoteIdx, setSelectedNoteIdx] = useState<number | null>(null);
  const [showCustomPicker, setShowCustomPicker] = useState<boolean>(defaultRange === 'custom');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedNoteIdx(null);
  }, [range, startStr, endStr]);

  const handleRangeChange = (next: AnalyticsRange) => {
    setRange(next);
    if (next === 'custom') {
      setShowCustomPicker(true);
      return;
    }
    setShowCustomPicker(false);
    const win = getDefaultWindowForRange(next);
    setStartStr(toDatetimeLocalValue(win.start));
    setEndStr(toDatetimeLocalValue(win.end));
  };

  const handleStartChange = (val: string) => {
    setStartStr(val);
    setRange('custom');
    setShowCustomPicker(true);
  };

  const handleEndChange = (val: string) => {
    setEndStr(val);
    setRange('custom');
    setShowCustomPicker(true);
  };

  const toggleSeries = (key: string) => {
    setActiveKeys((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const { startDate, endDate, spanHours } = useMemo(() => {
    const parsedStart = new Date(startStr);
    const parsedEnd = new Date(endStr);
    const validStart = Number.isNaN(parsedStart.getTime())
      ? getDefaultWindowForRange('30d').start
      : parsedStart;
    const validEnd = Number.isNaN(parsedEnd.getTime())
      ? getDefaultWindowForRange('30d').end
      : parsedEnd;

    const safeStart = validStart <= validEnd ? validStart : validEnd;
    const safeEnd =
      validStart <= validEnd
        ? validEnd
        : new Date(validStart.getTime() + 60 * 60 * 1000);
    const hrs = Math.max(1, (safeEnd.getTime() - safeStart.getTime()) / (1000 * 60 * 60));
    return { startDate: safeStart, endDate: safeEnd, spanHours: hrs };
  }, [startStr, endStr]);

  const baseKeyForSeries: BaseAnalyticsRange =
    range === 'custom'
      ? spanHours <= 24 * 8
        ? '7d'
        : spanHours <= 24 * 40
        ? '30d'
        : '90d'
      : range === '24h'
      ? '7d'
      : range;

  const pointCount = range === '24h' || spanHours <= 36 ? 9 : 10;

  const timestamps = useMemo(() => {
    const sMs = startDate.getTime();
    const eMs = endDate.getTime();
    const denom = Math.max(1, pointCount - 1);
    return Array.from({ length: pointCount }, (_, i) => {
      const t = sMs + ((eMs - sMs) * i) / denom;
      return new Date(t);
    });
  }, [startDate, endDate, pointCount]);

  const activeSeries = useMemo(
    () => series.filter((s) => activeKeys.includes(s.key)),
    [series, activeKeys]
  );

  const normalizedAnnotations = useMemo(() => {
    return annotations.map((a) => ({
      ...a,
      clampedIndex: Math.max(0, Math.min(pointCount - 1, a.index)),
      timestamp: timestamps[Math.max(0, Math.min(pointCount - 1, a.index))],
    }));
  }, [annotations, pointCount, timestamps]);

  const chartData = useMemo(() => {
    const shift = range === 'custom' ? Math.round((startDate.getDate() + endDate.getHours()) % 7) : 0;
    return timestamps.map((ts, idx) => {
      const row: Record<string, string | number> = {
        idx,
        label: formatAxisTick(ts, spanHours),
        fullDateTime: formatFullDateTime(ts),
      };
      for (const s of series) {
        const rawSource = s.values[baseKeyForSeries] ?? s.values['30d'] ?? [];
        const resampled = resampleArray(rawSource, pointCount, range === '24h' ? 1.2 : shift);
        const val = resampled[idx] ?? 0;
        row[s.key] = val;

        const prevSource = s.previous?.[baseKeyForSeries];
        if (prevSource && prevSource.length > 0) {
          const prevResampled = resampleArray(prevSource, pointCount, 0);
          row[`${s.key}_prev`] = prevResampled[idx] ?? 0;
        } else {
          row[`${s.key}_prev`] = Number((val * 0.84).toFixed(2));
        }
      }
      return row;
    });
  }, [timestamps, spanHours, series, baseKeyForSeries, pointCount, range, startDate, endDate]);

  const seriesSummaries = useMemo(() => {
    return series.map((s) => {
      const vals = chartData.map((r) => Number(r[s.key] ?? 0));
      const prevVals = chartData.map((r) => Number(r[`${s.key}_prev`] ?? 0));
      const isSum = s.aggregateMode === 'sum';
      const currentTotal = isSum
        ? vals.reduce((a, b) => a + b, 0)
        : vals[vals.length - 1] ?? 0;
      const prevTotal = isSum
        ? prevVals.reduce((a, b) => a + b, 0)
        : prevVals[prevVals.length - 1] ?? 0;
      const pctDelta =
        prevTotal > 0 ? ((currentTotal - prevTotal) / prevTotal) * 100 : 0;
      return {
        ...s,
        currentTotal,
        prevTotal,
        pctDelta,
      };
    });
  }, [series, chartData]);

  const activeSummaries = seriesSummaries.filter((s) => activeKeys.includes(s.key));
  const primaryActiveSeries = activeSeries[0];

  const pieData = useMemo(
    () =>
      activeSummaries
        .map((s) => ({
          key: s.key,
          name: s.label,
          value: Math.max(0.001, Math.abs(s.currentTotal)),
          rawValue: s.currentTotal,
          color: s.color,
          unit: s.unit ?? 'currency',
        }))
        .filter((d) => d.rawValue !== 0),
    [activeSummaries]
  );

  const pieTotal = useMemo(
    () => pieData.reduce((acc, d) => acc + d.value, 0),
    [pieData]
  );

  const primaryUnit = primaryActiveSeries?.unit ?? 'currency';

  const summaryA = seriesSummaries.find((s) => s.key === compareA) ?? seriesSummaries[0];
  const summaryB =
    seriesSummaries.find((s) => s.key === compareB) ??
    seriesSummaries[1] ??
    seriesSummaries[0];
  const diffAB = summaryA && summaryB ? summaryA.currentTotal - summaryB.currentTotal : 0;
  const sumAB =
    summaryA && summaryB
      ? Math.abs(summaryA.currentTotal) + Math.abs(summaryB.currentTotal)
      : 0;
  const shareA =
    sumAB > 0 && summaryA ? (Math.abs(summaryA.currentTotal) / sumAB) * 100 : 0;
  const ratioAB =
    summaryA && summaryB && summaryB.currentTotal !== 0
      ? summaryA.currentTotal / summaryB.currentTotal
      : null;

  const selectedAnnotation =
    selectedNoteIdx !== null
      ? normalizedAnnotations.find((a) => a.clampedIndex === selectedNoteIdx) ?? null
      : null;

  const gradientId = useMemo(
    () => `ga-fill-${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}`,
    [title]
  );

  return (
    <section
      ref={containerRef}
      className={`bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 sm:p-6 flex flex-col gap-4 ${className}`}
    >
      {/* Header Row: Title + Live Date & Time Window + Presets + View Switcher */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-[17px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-snug">
              {title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-[#6b524f] dark:text-[#b39a96]">
              {subtitle && <span>{subtitle}</span>}
              {subtitle && <span aria-hidden="true">·</span>}
              <span className="font-mono text-[11px] tabular-nums text-[#4d3634] dark:text-[#d9c4c0] inline-flex items-center gap-1">
                <FiIcon name="calendar" size="xs" className="text-[#0284c7] dark:text-[#38bdf8]" />
                {formatFullDateTime(startDate)} — {formatFullDateTime(endDate)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            {/* Dynamic Range Presets */}
            <div
              role="tablist"
              aria-label="Time range"
              className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg text-[11.5px] font-medium border border-[#ebdcd9]/70 dark:border-[#3d1722]"
            >
              {RANGE_LABELS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={range === r.id}
                  onClick={() => handleRangeChange(r.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    range === r.id
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* View Mode Toggle: Line / Pie / Table */}
            <div
              role="tablist"
              aria-label="Chart visualization mode"
              className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg text-[11.5px] font-medium border border-[#ebdcd9]/70 dark:border-[#3d1722]"
            >
              {([
                { id: 'line', label: 'Line' },
                { id: 'pie', label: 'Pie' },
                { id: 'table', label: 'Table' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    viewMode === m.id
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Flexible Date & Time Picker Bar (always visible when Custom is selected or toggled) */}
        {(showCustomPicker || range === 'custom') && (
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2 sm:gap-2.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#3f1823] px-3 py-2 text-xs">
            <span className="font-semibold text-[#4d3634] dark:text-[#d9c4c0] whitespace-nowrap">
              Date &amp; time window
            </span>
            <label className="flex sm:inline-flex items-center gap-1.5 text-[11px] text-[#6b524f] dark:text-[#b39a96] min-w-0">
              <span className="w-9 sm:w-auto shrink-0">From</span>
              <input
                type="datetime-local"
                value={startStr}
                onChange={(e) => handleStartChange(e.target.value)}
                aria-label="Start date and time"
                className="h-8 flex-1 sm:flex-none min-w-0 px-2 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[11px] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/35"
              />
            </label>
            <label className="flex sm:inline-flex items-center gap-1.5 text-[11px] text-[#6b524f] dark:text-[#b39a96] min-w-0">
              <span className="w-9 sm:w-auto shrink-0">To</span>
              <input
                type="datetime-local"
                value={endStr}
                onChange={(e) => handleEndChange(e.target.value)}
                aria-label="End date and time"
                className="h-8 flex-1 sm:flex-none min-w-0 px-2 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[11px] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/35"
              />
            </label>
            <button
              type="button"
              onClick={() => handleRangeChange('30d')}
              className="sm:ml-auto justify-self-start text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline whitespace-nowrap"
            >
              Reset to last 30d
            </button>
          </div>
        )}
      </div>

      {/* Metric Selector Strip (Left-side 10% color fill when active) */}
      {!compactHeader && (
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 border-b border-[#f0e5e2] dark:border-[#3a121f] pb-3.5">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            {seriesSummaries.map((s) => {
              const isActive = activeKeys.includes(s.key);
              const isPositive = s.deltaPositive ?? s.pctDelta >= 0;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => toggleSeries(s.key)}
                  aria-pressed={isActive}
                  className={`group relative overflow-hidden text-left py-2 pr-2.5 sm:pr-3 rounded-xl border transition-all min-w-0 sm:min-w-[144px] ${
                    isActive
                      ? 'bg-[#fbf5f3] dark:bg-[#2e0f19] border-[#e2cfcb] dark:border-[#5a2635] pl-[24px] sm:pl-[26px] shadow-2xs'
                      : 'bg-white/60 dark:bg-[#1b070d]/50 border-[#ebdcd9] dark:border-[#3d1722] pl-3 opacity-60 hover:opacity-95 hover:bg-[#fbf5f3]/70 dark:hover:bg-[#2e0f19]/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-[10%] max-w-[18px] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundColor: s.color }}
                  />
                  <div className="text-[11.5px] font-medium text-[#4d3634] dark:text-[#d9c4c0] truncate">
                    {s.label}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-display text-lg font-bold tracking-tight tabular-nums text-[#2b0a14] dark:text-white">
                      {formatAnalyticsValue(s.currentTotal, s.unit ?? 'currency', true)}
                    </span>
                    <span
                      className={`font-mono text-[10.5px] font-semibold tabular-nums ${
                        isPositive
                          ? 'text-[#17603c] dark:text-[#4ade80]'
                          : 'text-[#b42318] dark:text-[#fca5a5]'
                      }`}
                    >
                      {s.deltaLabel ??
                        `${s.pctDelta >= 0 ? '↑' : '↓'} ${Math.abs(s.pctDelta).toFixed(1)}%`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setShowCustomPicker((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white whitespace-nowrap"
            >
              <FiIcon name="clock" size="xs" />
              <span>{showCustomPicker ? 'Hide date & time' : 'Pick date & time'}</span>
            </button>

            {viewMode === 'line' && (
              <label className="inline-flex items-center gap-2 text-[11.5px] text-[#6b524f] dark:text-[#b39a96] cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={comparePrev}
                  onChange={(e) => setComparePrev(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-[#0284c7] cursor-pointer"
                />
                <span>Compare previous</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Classic Google Analytics Area/Line Chart with Linear Segments, Solid Dots, Translucent Fill & Note Markers */}
      {viewMode === 'line' && (
        <div className="flex flex-col lg:flex-row items-stretch gap-4">
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="h-[220px] sm:h-[260px] md:h-[285px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 14, right: 16, left: 0, bottom: 2 }}
                >
                  <defs>
                    {primaryActiveSeries && (
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={primaryActiveSeries.color} stopOpacity={0.22} />
                        <stop offset="92%" stopColor={primaryActiveSeries.color} stopOpacity={0.04} />
                        <stop offset="100%" stopColor={primaryActiveSeries.color} stopOpacity={0} />
                      </linearGradient>
                    )}
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke="#d9e2ec"
                    strokeOpacity={0.85}
                    className="dark:opacity-20"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={{ stroke: '#cbd5e1', strokeOpacity: 0.7 }}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
                    dy={7}
                    minTickGap={26}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={54}
                    tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                    tickFormatter={(val: number) =>
                      formatAnalyticsValue(val, primaryUnit, true)
                    }
                  />
                  <Tooltip
                    cursor={{ stroke: '#0284c7', strokeOpacity: 0.38, strokeWidth: 1 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const datum = payload[0]?.payload as Record<string, unknown> | undefined;
                      const fullDT = String(datum?.fullDateTime ?? '');
                      return (
                        <div className="rounded-xl bg-[#1f0810] border border-[#4d202b] px-3.5 py-2.5 shadow-xl text-white min-w-[190px]">
                          <div className="font-mono text-[10.5px] font-semibold text-[#e6d5d2] border-b border-white/10 pb-1.5 mb-1.5">
                            {fullDT}
                          </div>
                          <div className="space-y-1">
                            {payload.map((entry) => {
                              const keyStr = String(entry.dataKey ?? '');
                              const isPrev = keyStr.endsWith('_prev');
                              const baseKey = isPrev ? keyStr.replace(/_prev$/, '') : keyStr;
                              const def = series.find((s) => s.key === baseKey);
                              const formatted = formatAnalyticsValue(
                                Number(entry.value ?? 0),
                                def?.unit ?? primaryUnit,
                                false
                              );
                              return (
                                <div
                                  key={keyStr}
                                  className="flex items-center justify-between gap-4 text-[11.5px]"
                                >
                                  <span className="inline-flex items-center gap-1.5 text-[#f0e4e2]">
                                    <span
                                      className="w-2 h-2 rounded-full shrink-0"
                                      style={{
                                        backgroundColor: String(entry.color ?? def?.color ?? '#0284c7'),
                                        opacity: isPrev ? 0.55 : 1,
                                      }}
                                    />
                                    <span>
                                      {isPrev ? `${def?.label ?? baseKey} (prev)` : def?.label ?? baseKey}
                                    </span>
                                  </span>
                                  <span className="font-mono font-semibold tabular-nums text-white">
                                    {formatted}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }}
                  />
                  {activeSeries.map((s, idx) => (
                    <Area
                      key={s.key}
                      type="linear"
                      dataKey={s.key}
                      stroke={s.color}
                      strokeWidth={idx === 0 ? 3 : 2}
                      fill={idx === 0 ? `url(#${gradientId})` : 'transparent'}
                      fillOpacity={1}
                      dot={{
                        r: idx === 0 ? 4.5 : 3.5,
                        fill: s.color,
                        stroke: '#ffffff',
                        strokeWidth: 1.5,
                      }}
                      activeDot={{
                        r: idx === 0 ? 6.5 : 5,
                        fill: s.color,
                        stroke: '#ffffff',
                        strokeWidth: 2,
                      }}
                      isAnimationActive={false}
                    />
                  ))}
                  {comparePrev &&
                    activeSeries.map((s) => (
                      <Area
                        key={`${s.key}_prev`}
                        type="linear"
                        dataKey={`${s.key}_prev`}
                        stroke={s.color}
                        strokeOpacity={0.45}
                        strokeWidth={1.75}
                        strokeDasharray="4 4"
                        fill="transparent"
                        dot={{ r: 2, fill: s.color, strokeWidth: 0, fillOpacity: 0.45 }}
                        activeDot={{ r: 3.5, fill: s.color }}
                        isAnimationActive={false}
                      />
                    ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Baseline Speech-Bubble Annotation Markers (matches classic GA note pins) */}
            {normalizedAnnotations.length > 0 && (
              <div className="relative h-6 ml-[54px] mr-[16px] -mt-1 select-none">
                {normalizedAnnotations.map((note) => {
                  const pct =
                    pointCount > 1 ? (note.clampedIndex / (pointCount - 1)) * 100 : 50;
                  const isOpen = selectedNoteIdx === note.clampedIndex;
                  return (
                    <button
                      key={`${note.label}-${note.clampedIndex}`}
                      type="button"
                      onClick={() =>
                        setSelectedNoteIdx((prev) =>
                          prev === note.clampedIndex ? null : note.clampedIndex
                        )
                      }
                      style={{ left: `${pct}%` }}
                      title={`${note.label}: ${note.note}`}
                      aria-label={`Annotation: ${note.label}`}
                      className={`-translate-x-1/2 absolute top-0 inline-flex items-center justify-center w-5 h-5 rounded border transition-colors ${
                        isOpen
                          ? 'bg-[#0284c7] border-[#0284c7] text-white shadow-sm'
                          : 'bg-white dark:bg-[#1b070d] border-[#cbd5e1] dark:border-[#4d202b] text-[#64748b] dark:text-[#d9c4c0] hover:border-[#0284c7] hover:text-[#0284c7]'
                      }`}
                    >
                      <FiIcon name="comment-alt" size="xs" className="w-3 h-3" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Expanded Annotation Detail Bar */}
            {selectedAnnotation && (
              <div className="mt-2 ml-0 sm:ml-[54px] rounded-xl bg-[#f0f9ff] dark:bg-[#102638] border border-[#bae6fd] dark:border-[#1e4b6b] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#0c4a6e] dark:text-[#e0f2fe]">
                  <span className="font-semibold">{selectedAnnotation.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    {formatFullDateTime(selectedAnnotation.timestamp)}
                  </span>
                  <span aria-hidden="true">—</span>
                  <span>{selectedAnnotation.note}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNoteIdx(null)}
                  className="text-[11px] font-semibold text-[#0284c7] dark:text-[#7dd3fc] hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Direct Right-Side Series End Labels (Evenly stacked in metric order) */}
          <div className="lg:w-[176px] shrink-0 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col lg:justify-start content-start gap-2 py-1 lg:py-2 border-t lg:border-t-0 lg:border-l border-[#f0e5e2] dark:border-[#3a121f] pt-3 lg:pt-2 lg:pl-4">
            {activeSummaries.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                className="flex items-stretch overflow-hidden text-left group rounded-lg border border-[#ebdcd9] dark:border-[#3d1722] bg-[#fbf5f3]/70 dark:bg-[#2e0f19]/60 transition-opacity hover:opacity-85 w-full shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="w-[10%] min-w-[10px] max-w-[18px] shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <div className="flex-1 min-w-0 py-1.5 px-2.5">
                  <div className="text-[11.5px] font-semibold text-[#2b0a14] dark:text-white leading-tight truncate">
                    {s.label}
                  </div>
                  <div className="font-mono text-xs text-[#6b524f] dark:text-[#d9c4c0] tabular-nums mt-0.5">
                    {formatAnalyticsValue(s.currentTotal, s.unit ?? 'currency', true)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'pie' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-2">
          <div className="md:col-span-5 relative h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={98}
                  paddingAngle={2}
                  strokeWidth={0}
                  onClick={(entry) => {
                    const entryKey = entry?.key ? String(entry.key) : '';
                    if (entryKey) {
                      setActivePieKey((prev) => (prev === entryKey ? null : entryKey));
                    }
                  }}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={entry.color}
                      opacity={activePieKey && activePieKey !== entry.key ? 0.35 : 1}
                      className="cursor-pointer transition-opacity"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => {
                    const num = Number(value ?? 0);
                    const pct = pieTotal > 0 ? ((num / pieTotal) * 100).toFixed(1) : '0.0';
                    return [
                      `${formatAnalyticsValue(num, primaryUnit, false)} (${pct}%)`,
                      String(name ?? ''),
                    ];
                  }}
                  contentStyle={{
                    backgroundColor: '#1f0810',
                    borderColor: '#4d202b',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <span className="text-[11px] text-[#8c716d] dark:text-[#9c8480]">
                {activePieKey
                  ? pieData.find((d) => d.key === activePieKey)?.name
                  : 'Combined Mix'}
              </span>
              <span className="font-display text-lg font-bold text-[#2b0a14] dark:text-white tabular-nums mt-0.5">
                {activePieKey
                  ? `${(((pieData.find((d) => d.key === activePieKey)?.value ?? 0) / Math.max(pieTotal, 1)) * 100).toFixed(1)}%`
                  : formatAnalyticsValue(pieTotal, primaryUnit, true)}
              </span>
            </div>
          </div>

          <div className="md:col-span-7 space-y-2">
            {pieData.map((d) => {
              const pct = pieTotal > 0 ? (d.value / pieTotal) * 100 : 0;
              const isSelected = activePieKey === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setActivePieKey((prev) => (prev === d.key ? null : d.key))}
                  className={`flex items-stretch overflow-hidden w-full text-left transition-all rounded-xl border ${
                    isSelected
                      ? 'bg-[#fdf2f4] dark:bg-[#3a121f] border-[#e2cfcb] dark:border-[#63293a]'
                      : 'bg-white dark:bg-[#1b070d]/40 border-[#f0e5e2] dark:border-[#3a121f] hover:bg-[#fbf5f3] dark:hover:bg-[#2d0f18]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-[10%] shrink-0 transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-35'
                    }`}
                    style={{ backgroundColor: d.color }}
                  />
                  <div className="flex-1 min-w-0 py-2.5 pl-2.5 pr-3 flex items-center justify-between gap-2 sm:gap-4">
                    <span className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate min-w-0 flex-1">
                      {d.name}
                    </span>
                    <div className="hidden sm:block w-28 h-2 rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, pct)}%`, backgroundColor: d.color }}
                      />
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                      <span className="font-semibold text-[#2b0a14] dark:text-white">
                        {formatAnalyticsValue(d.rawValue, d.unit, true)}
                      </span>
                      <span className="text-[#8c716d] dark:text-[#b39a96] w-11 text-right">
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === 'table' && (
        <div className="overflow-x-auto border-t border-[#f0e5e2] dark:border-[#3a121f] pt-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96]">
                <th className="py-2.5 pr-4 text-left font-semibold whitespace-nowrap">
                  Date &amp; Time
                </th>
                {activeSeries.map((s) => (
                  <th key={s.key} className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.label}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#32111c] font-mono tabular-nums">
              {chartData.map((row) => (
                <tr key={String(row.idx)} className="hover:bg-[#fbf5f3]/70 dark:hover:bg-[#2c0e18]">
                  <td className="py-2 pr-4 font-mono text-[11px] font-medium text-[#2b0a14] dark:text-white whitespace-nowrap">
                    {String(row.fullDateTime)}
                  </td>
                  {activeSeries.map((s) => (
                    <td
                      key={s.key}
                      className="py-2 px-3 text-right text-[#4d3634] dark:text-[#e6d5d2] whitespace-nowrap"
                    >
                      {formatAnalyticsValue(Number(row[s.key] ?? 0), s.unit ?? 'currency', false)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer: Inline Field Comparison Calculator + View as Table Shortcut */}
      <div className="pt-3.5 border-t border-[#f0e5e2] dark:border-[#3a121f] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === 'table' ? 'line' : 'table'))}
          className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline self-start xl:self-center whitespace-nowrap"
        >
          {viewMode === 'table' ? 'Back to line chart' : 'View as table'}
        </button>

        {series.length >= 2 && summaryA && summaryB && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="text-[#8c716d] dark:text-[#9c8480] font-medium">Compare</span>
            <select
              aria-label="Compare field A"
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              className="h-8 px-2.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/35"
            >
              {series.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <span className="text-[#8c716d] dark:text-[#9c8480]">vs</span>
            <select
              aria-label="Compare field B"
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              className="h-8 px-2.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]/35"
            >
              {series.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-1 font-mono tabular-nums text-[11.5px]">
              <span className="text-[#6b524f] dark:text-[#b39a96]">
                Diff:{' '}
                <strong className="text-[#2b0a14] dark:text-white">
                  {formatAnalyticsValue(diffAB, summaryA.unit ?? 'currency', true)}
                </strong>
              </span>
              <span className="text-[#6b524f] dark:text-[#b39a96]">
                Share:{' '}
                <strong className="text-[#960d32] dark:text-[#ff9fb0]">
                  {shareA.toFixed(1)}%
                </strong>
              </span>
              <span className="text-[#6b524f] dark:text-[#b39a96]">
                Ratio:{' '}
                <strong className="text-[#17603c] dark:text-[#86efac]">
                  {ratioAB !== null ? `${ratioAB.toFixed(2)}×` : '—'}
                </strong>
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
