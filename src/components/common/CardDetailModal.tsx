import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { FiIcon } from './FiIcon';
import { AnimatedNumber } from './AnimatedNumber';
import { useAdmin } from '../../context/AdminContext';
import { getKpiImageForIcon } from '../../assets/kpiImages';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import {
  formatFullDateTime,
  toDatetimeLocalValue,
} from '../charts/AnalyticsExplorerChart';

const SLICE_PALETTE = ['#0284c7', '#16a34a', '#ea580c', '#960d32', '#7c3aed', '#0d9488'];
type InspectorRange = '24h' | '7d' | '30d' | 'custom';

function parseNumericField(raw: string | number): { num: number; isCurrency: boolean; isPercent: boolean } | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    return { num: Math.abs(raw), isCurrency: false, isPercent: false };
  }
  const str = String(raw).trim();
  if (!str) return null;
  const isCurrency = str.includes('₹');
  const isPercent = str.endsWith('%');
  const hasK = /[0-9.]\s*[kK]\b/.test(str);
  const hasL = /[0-9.]\s*[lL]\b/.test(str);
  const match = str.match(/-?\d[\d,]*(?:\.\d+)?/);
  if (!match) return null;
  let num = parseFloat(match[0].replace(/,/g, ''));
  if (!Number.isFinite(num)) return null;
  if (hasK) num *= 1000;
  if (hasL) num *= 100000;
  return { num: Math.abs(num), isCurrency, isPercent };
}

function formatComputedValue(val: number, isCurrency: boolean, isPercent: boolean): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '−' : '';
  if (isPercent) return `${sign}${abs.toFixed(1)}%`;
  if (isCurrency) {
    if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
    if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(2)}K`;
    return `${sign}₹${abs.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }
  if (Number.isInteger(abs)) return `${sign}${abs.toLocaleString('en-IN')}`;
  return `${sign}${abs.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function CardDetailModal() {
  const { cardDetail, closeCardDetail } = useAdmin();
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);
  const [activeSlice, setActiveSlice] = useState<string | null>(null);
  const [compareA, setCompareA] = useState<number>(0);
  const [compareB, setCompareB] = useState<number>(1);
  const [inspectorRange, setInspectorRange] = useState<InspectorRange>('30d');
  const [customStart, setCustomStart] = useState<string>(() => {
    const d = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);
    d.setHours(9, 0, 0, 0);
    return toDatetimeLocalValue(d);
  });
  const [customEnd, setCustomEnd] = useState<string>(() => {
    const d = new Date();
    d.setSeconds(0, 0);
    return toDatetimeLocalValue(d);
  });

  useBodyScrollLock(Boolean(cardDetail));

  useEffect(() => {
    setImgFailed(false);
    setActiveSlice(null);
    setCompareA(0);
    setCompareB(1);
    setInspectorRange('30d');
  }, [cardDetail?.title]);

  const handleInspectorRange = (next: InspectorRange) => {
    setInspectorRange(next);
    if (next === 'custom') return;
    const end = new Date();
    end.setSeconds(0, 0);
    const start = new Date(end.getTime());
    if (next === '24h') start.setTime(end.getTime() - 24 * 60 * 60 * 1000);
    if (next === '7d') start.setTime(end.getTime() - 6 * 24 * 60 * 60 * 1000);
    if (next === '30d') start.setTime(end.getTime() - 29 * 24 * 60 * 60 * 1000);
    setCustomStart(toDatetimeLocalValue(start));
    setCustomEnd(toDatetimeLocalValue(end));
  };

  const numericSeries = useMemo(() => {
    if (!cardDetail) return [];
    if (cardDetail.chartData && cardDetail.chartData.length >= 2) {
      return cardDetail.chartData.map((d, idx) => ({
        name: d.name,
        value: Math.max(0, d.value),
        color: d.color ?? SLICE_PALETTE[idx % SLICE_PALETTE.length],
        rawLabel: formatComputedValue(d.value, String(cardDetail.metricValue ?? '').includes('₹'), false),
        isCurrency: String(cardDetail.metricValue ?? '').includes('₹'),
        isPercent: false,
      }));
    }

    const extracted: {
      name: string;
      value: number;
      color: string;
      rawLabel: string;
      isCurrency: boolean;
      isPercent: boolean;
    }[] = [];

    for (const f of cardDetail.fields ?? []) {
      const parsed = parseNumericField(f.value);
      if (parsed && parsed.num >= 0 && !parsed.isPercent) {
        extracted.push({
          name: f.label,
          value: parsed.num,
          color: SLICE_PALETTE[extracted.length % SLICE_PALETTE.length],
          rawLabel: String(f.value),
          isCurrency: parsed.isCurrency,
          isPercent: parsed.isPercent,
        });
      }
    }
    return extracted;
  }, [cardDetail]);

  const chartPositiveSeries = useMemo(
    () => numericSeries.filter((s) => s.value > 0),
    [numericSeries]
  );

  const totalValue = useMemo(
    () => chartPositiveSeries.reduce((acc, s) => acc + s.value, 0),
    [chartPositiveSeries]
  );

  const primaryParsed = useMemo(() => {
    if (!cardDetail) return null;
    if (cardDetail.metricValue !== undefined) {
      return parseNumericField(cardDetail.metricValue);
    }
    if (chartPositiveSeries[0]) {
      return {
        num: chartPositiveSeries[0].value,
        isCurrency: chartPositiveSeries[0].isCurrency,
        isPercent: chartPositiveSeries[0].isPercent,
      };
    }
    return null;
  }, [cardDetail, chartPositiveSeries]);

  const trendSeriesData = useMemo(() => {
    if (!primaryParsed || primaryParsed.num <= 0) return [];
    const parsedStart = new Date(customStart);
    const parsedEnd = new Date(customEnd);
    const sDate = Number.isNaN(parsedStart.getTime())
      ? new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)
      : parsedStart;
    const eDate = Number.isNaN(parsedEnd.getTime()) ? new Date() : parsedEnd;
    const safeStart = sDate <= eDate ? sDate : eDate;
    const safeEnd = sDate <= eDate ? eDate : new Date(sDate.getTime() + 60 * 60 * 1000);
    const spanHrs = Math.max(1, (safeEnd.getTime() - safeStart.getTime()) / (1000 * 60 * 60));
    const count = 8;
    const base = primaryParsed.num;
    const weights = [0.28, 0.56, 0.64, 0.44, 0.92, 0.58, 0.36, 1.0];
    const secWeights = [0.12, 0.19, 0.24, 0.16, 0.42, 0.22, 0.14, 0.38];
    const terWeights = [0.06, 0.08, 0.12, 0.09, 0.16, 0.11, 0.07, 0.21];

    return Array.from({ length: count }, (_, i) => {
      const ts = new Date(
        safeStart.getTime() + ((safeEnd.getTime() - safeStart.getTime()) * i) / (count - 1)
      );
      const tickLabel =
        spanHrs <= 36
          ? new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).format(ts)
          : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(ts);
      return {
        label: tickLabel,
        fullDateTime: formatFullDateTime(ts),
        primary: Number((base * weights[i]).toFixed(2)),
        secondary: chartPositiveSeries[1]
          ? Number((chartPositiveSeries[1].value * secWeights[i] * 2.1).toFixed(2))
          : 0,
        tertiary: chartPositiveSeries[2]
          ? Number((chartPositiveSeries[2].value * terWeights[i] * 2.4).toFixed(2))
          : 0,
      };
    });
  }, [primaryParsed, customStart, customEnd, chartPositiveSeries]);

  if (!cardDetail) return null;

  const resolvedImage = cardDetail.imageSrc ?? getKpiImageForIcon(cardDetail.icon);
  const showImage = Boolean(resolvedImage) && !imgFailed;

  const badgeToneClass =
    cardDetail.badgeTone === 'green'
      ? 'text-[#17603c] dark:text-[#4ade80]'
      : cardDetail.badgeTone === 'danger'
      ? 'text-[#b42318] dark:text-[#fca5a5]'
      : cardDetail.badgeTone === 'neutral'
      ? 'text-[#6b524f] dark:text-[#b39a96]'
      : 'text-[#960d32] dark:text-[#ff9fb0]';

  const metricValueClasses =
    cardDetail.tone === 'green'
      ? 'text-[#17603c] dark:text-[#86efac]'
      : cardDetail.tone === 'danger'
      ? 'text-[#b42318] dark:text-[#fca5a5]'
      : 'text-[#2b0a14] dark:text-white';

  const handlePrimaryAction = () => {
    const action = cardDetail.onAction;
    const path = cardDetail.actionPath;
    closeCardDetail();
    if (action) {
      action();
    } else if (path) {
      navigate(path);
    }
  };

  const canCompare = numericSeries.length >= 2;
  const itemA = numericSeries[compareA] ?? numericSeries[0];
  const itemB = numericSeries[compareB] ?? numericSeries[1];
  const diffAB = itemA && itemB ? itemA.value - itemB.value : 0;
  const combinedAB = itemA && itemB ? itemA.value + itemB.value : 0;
  const shareA = combinedAB > 0 && itemA ? (itemA.value / combinedAB) * 100 : 0;
  const ratioAB = itemA && itemB && itemB.value > 0 ? itemA.value / itemB.value : null;

  const selectedPoint = activeSlice
    ? chartPositiveSeries.find((s) => s.name === activeSlice) ?? null
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={cardDetail.title}
    >
      {/* Subtle Backdrop */}
      <div
        className="card-detail-backdrop fixed inset-0 bg-[#1b070d]/45 dark:bg-black/60 backdrop-blur-[1.5px]"
        onClick={closeCardDetail}
      />

      {/* Docked Right-Side Analytics Inspector Panel — full-width mobile, 88-92% tablet, 80% desktop */}
      <aside className="drawer-slide-in relative z-10 h-[100dvh] w-full sm:w-[92vw] lg:w-[88vw] xl:w-[80vw] flex flex-col bg-white dark:bg-[#1f0810] border-l border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl overflow-hidden">
        {/* Top Inspector Header */}
        <header className="px-4 sm:px-5 py-2.5 sm:py-3 border-b border-[#ebdcd9] dark:border-[#3f1823] flex items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            {showImage ? (
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl overflow-hidden border border-[#ebdcd9] dark:border-[#4d202b] shrink-0 bg-[#fbf5f3] dark:bg-[#1b070d] block">
                <img
                  src={resolvedImage}
                  alt={`${cardDetail.title} emblem`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              </span>
            ) : (
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#fdf2f4] dark:bg-[#3d0516] border border-[#f5c2cd] dark:border-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name={cardDetail.icon ?? 'info'} size="md" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="font-display text-base sm:text-xl font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight break-words">
                  {cardDetail.title}
                </h2>
                {cardDetail.badge && (
                  <span className={`text-[11px] sm:text-xs font-semibold tabular-nums ${badgeToneClass}`}>
                    {cardDetail.badge}
                  </span>
                )}
              </div>
              {cardDetail.subtitle && (
                <p className="text-[11px] sm:text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5 truncate">
                  {cardDetail.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {cardDetail.metricValue !== undefined && (
              <div className="hidden sm:flex flex-col items-end pr-3 border-r border-[#ebdcd9] dark:border-[#3f1823]">
                <span className={`font-display text-2xl lg:text-[28px] font-bold tracking-tight leading-none tabular-nums ${metricValueClasses}`}>
                  <AnimatedNumber value={cardDetail.metricValue} />
                </span>
                {cardDetail.metricCaption && (
                  <span className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1">
                    {cardDetail.metricCaption}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={closeCardDetail}
              className="h-9 w-9 rounded-lg flex items-center justify-center text-[#6b524f] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] hover:text-[#2b0a14] dark:hover:text-white transition-colors shrink-0"
              aria-label="Close inspector"
            >
              <FiIcon name="cross-small" size="md" />
            </button>
          </div>
        </header>

        {/* Responsive Inspector Body — zero scroll on tall PC screens (>=1280x700), smooth scroll on mobile/tablet/short viewports */}
        <div className="flex-1 min-h-0 overflow-y-auto [@media(min-width:1280px)_and_(min-height:700px)]:overflow-hidden overscroll-contain px-4 sm:px-5 py-3 flex flex-col gap-3 xl:gap-2.5 text-xs">
          {/* Mobile KPI Callout (sm+ shows inline in header) */}
          {cardDetail.metricValue !== undefined && (
            <div className="sm:hidden pb-2.5 border-b border-[#f0e5e2] dark:border-[#34121d] shrink-0">
              <div className={`font-display text-[26px] font-bold tracking-tight leading-none tabular-nums ${metricValueClasses}`}>
                <AnimatedNumber value={cardDetail.metricValue} />
              </div>
              {cardDetail.metricCaption && (
                <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1">
                  {cardDetail.metricCaption}
                </p>
              )}
            </div>
          )}

          {cardDetail.description && (
            <p className="text-[11.5px] leading-snug text-[#4d3634] dark:text-[#d9c4c0] max-w-5xl shrink-0 xl:line-clamp-2">
              {cardDetail.description}
            </p>
          )}

          <div
            className={`grid grid-cols-1 gap-3.5 items-stretch xl:flex-1 xl:min-h-0 ${
              trendSeriesData.length >= 2 && primaryParsed ? 'xl:grid-cols-12' : 'max-w-4xl'
            }`}
          >
            {/* Left Primary Analytics Column */}
            {trendSeriesData.length >= 2 && primaryParsed && (
              <div className="xl:col-span-7 flex flex-col gap-3 xl:gap-2.5 min-w-0 xl:min-h-0">
                {/* Classic GA-Style Area Trend Graph with Dynamic Date & Time */}
                <section className="shrink-0 xl:shrink xl:flex-1 xl:min-h-0 flex flex-col rounded-xl border border-[#ebdcd9] dark:border-[#3f1823] bg-[#fbf5f3]/45 dark:bg-[#19060c]/60 p-3 gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white leading-tight">
                        Trend Over Date &amp; Time
                      </h3>
                      <p className="font-mono text-[10px] text-[#8c716d] dark:text-[#9c8480] tabular-nums mt-0.5 break-words">
                        {trendSeriesData[0]?.fullDateTime} → {trendSeriesData[trendSeriesData.length - 1]?.fullDateTime}
                      </p>
                    </div>
                    <div className="inline-flex bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#3f1823] p-0.5 rounded-lg text-[10.5px] font-medium">
                      {([
                        { id: '24h', label: '24h' },
                        { id: '7d', label: '7d' },
                        { id: '30d', label: '30d' },
                        { id: 'custom', label: 'Custom' },
                      ] as const).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleInspectorRange(r.id)}
                          className={`px-2.5 py-1 rounded-md transition-colors ${
                            inspectorRange === r.id
                              ? 'bg-[#960d32] text-white font-semibold'
                              : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {inspectorRange === 'custom' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#3f1823] px-3 py-2 shrink-0">
                      <label className="flex items-center gap-1.5 text-[10.5px] text-[#6b524f] dark:text-[#b39a96] min-w-0">
                        <span className="shrink-0 w-9 sm:w-auto">From</span>
                        <input
                          type="datetime-local"
                          value={customStart}
                          onChange={(e) => {
                            setCustomStart(e.target.value);
                            setInspectorRange('custom');
                          }}
                          className="h-7 flex-1 min-w-0 px-2 rounded bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[10.5px] text-[#2b0a14] dark:text-white"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-[10.5px] text-[#6b524f] dark:text-[#b39a96] min-w-0">
                        <span className="shrink-0 w-9 sm:w-auto">To</span>
                        <input
                          type="datetime-local"
                          value={customEnd}
                          onChange={(e) => {
                            setCustomEnd(e.target.value);
                            setInspectorRange('custom');
                          }}
                          className="h-7 flex-1 min-w-0 px-2 rounded bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[10.5px] text-[#2b0a14] dark:text-white"
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#4d3634] dark:text-[#d9c4c0]">
                    <span className="overflow-hidden inline-flex items-stretch rounded-md border border-[#ebdcd9] dark:border-[#3f1823] bg-white dark:bg-[#240b13]">
                      <span aria-hidden="true" className="w-1.5 shrink-0 bg-[#0284c7]" />
                      <span className="px-2 py-0.5 font-medium">{cardDetail.title}</span>
                    </span>
                    {chartPositiveSeries[1] && (
                      <span className="overflow-hidden inline-flex items-stretch rounded-md border border-[#ebdcd9] dark:border-[#3f1823] bg-white dark:bg-[#240b13]">
                        <span aria-hidden="true" className="w-1.5 shrink-0 bg-[#16a34a]" />
                        <span className="px-2 py-0.5 font-medium truncate max-w-[140px]">
                          {chartPositiveSeries[1].name}
                        </span>
                      </span>
                    )}
                    {chartPositiveSeries[2] && (
                      <span className="overflow-hidden inline-flex items-stretch rounded-md border border-[#ebdcd9] dark:border-[#3f1823] bg-white dark:bg-[#240b13]">
                        <span aria-hidden="true" className="w-1.5 shrink-0 bg-[#ea580c]" />
                        <span className="px-2 py-0.5 font-medium truncate max-w-[140px]">
                          {chartPositiveSeries[2].name}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="h-[205px] sm:h-[230px] xl:h-auto xl:flex-1 xl:min-h-[165px] xl:max-h-[280px] w-full shrink-0 xl:shrink">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendSeriesData} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
                        <defs>
                          <linearGradient id="inspector-ga-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0284c7" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#0284c7" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="#d9e2ec" strokeOpacity={0.75} className="dark:opacity-20" />
                        <XAxis
                          dataKey="label"
                          axisLine={{ stroke: '#cbd5e1', strokeOpacity: 0.6 }}
                          tickLine={false}
                          tick={{ fill: '#64748b', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
                          minTickGap={22}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          width={54}
                          tick={{ fill: '#64748b', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }}
                          tickFormatter={(val: number) =>
                            formatComputedValue(val, primaryParsed.isCurrency, primaryParsed.isPercent)
                          }
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const datum = payload[0]?.payload as { fullDateTime?: string } | undefined;
                            return (
                              <div className="rounded-lg bg-[#1f0810] border border-[#4d202b] px-3 py-2 text-[11px] text-white shadow-lg">
                                <div className="font-mono text-[10px] text-[#e6d5d2] mb-1">
                                  {datum?.fullDateTime}
                                </div>
                                {payload.map((entry) => (
                                  <div key={String(entry.dataKey)} className="flex items-center justify-between gap-3">
                                    <span>
                                      {entry.dataKey === 'primary'
                                        ? cardDetail.title
                                        : entry.dataKey === 'secondary'
                                        ? chartPositiveSeries[1]?.name
                                        : chartPositiveSeries[2]?.name}
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums">
                                      {formatComputedValue(
                                        Number(entry.value ?? 0),
                                        primaryParsed.isCurrency,
                                        primaryParsed.isPercent
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            );
                          }}
                        />
                        <Area
                          type="linear"
                          dataKey="primary"
                          stroke="#0284c7"
                          strokeWidth={2.5}
                          fill="url(#inspector-ga-fill)"
                          dot={{ r: 3.5, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 1.5 }}
                          activeDot={{ r: 5.5, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 1.5 }}
                          isAnimationActive={false}
                        />
                        {chartPositiveSeries[1] && (
                          <Area
                            type="linear"
                            dataKey="secondary"
                            stroke="#16a34a"
                            strokeWidth={1.75}
                            fill="transparent"
                            dot={{ r: 2.75, fill: '#16a34a', stroke: '#ffffff', strokeWidth: 1 }}
                            activeDot={{ r: 4.5, fill: '#16a34a', stroke: '#ffffff', strokeWidth: 1.5 }}
                            isAnimationActive={false}
                          />
                        )}
                        {chartPositiveSeries[2] && (
                          <Area
                            type="linear"
                            dataKey="tertiary"
                            stroke="#ea580c"
                            strokeWidth={1.75}
                            fill="transparent"
                            dot={{ r: 2.75, fill: '#ea580c', stroke: '#ffffff', strokeWidth: 1 }}
                            activeDot={{ r: 4.5, fill: '#ea580c', stroke: '#ffffff', strokeWidth: 1.5 }}
                            isAnimationActive={false}
                          />
                        )}
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                {/* Field Comparison Calculator */}
                {canCompare && itemA && itemB && (
                  <section className="shrink-0 rounded-xl border border-[#ebdcd9] dark:border-[#3f1823] p-3 space-y-2">
                    <h3 className="font-display text-[13px] font-bold text-[#2b0a14] dark:text-white leading-tight">
                      Field Comparison Calculator
                    </h3>

                    <div className="flex flex-wrap items-end gap-2.5">
                      <div className="flex-1 min-w-[130px]">
                        <label className="block text-[10px] text-[#8c716d] dark:text-[#9c8480] mb-0.5">
                          Field A
                        </label>
                        <select
                          value={compareA}
                          onChange={(e) => setCompareA(Number(e.target.value))}
                          className="w-full h-7 px-2 rounded-lg bg-[#fbf5f3] dark:bg-[#2a0c15] border border-[#ebdcd9] dark:border-[#4d202b] text-[11.5px] font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
                        >
                          {numericSeries.map((s, idx) => (
                            <option key={s.name} value={idx}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1 min-w-[130px]">
                        <label className="block text-[10px] text-[#8c716d] dark:text-[#9c8480] mb-0.5">
                          Field B
                        </label>
                        <select
                          value={compareB}
                          onChange={(e) => setCompareB(Number(e.target.value))}
                          className="w-full h-7 px-2 rounded-lg bg-[#fbf5f3] dark:bg-[#2a0c15] border border-[#ebdcd9] dark:border-[#4d202b] text-[11.5px] font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
                        >
                          {numericSeries.map((s, idx) => (
                            <option key={s.name} value={idx}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-2 min-[400px]:gap-0 min-[400px]:divide-x divide-[#ebdcd9] dark:divide-[#3f1823] pt-0.5">
                      <div className="min-[400px]:pr-2.5">
                        <div className="text-[10px] text-[#8c716d] dark:text-[#9c8480]">Difference</div>
                        <div className="font-mono text-xs sm:text-[13px] font-bold text-[#2b0a14] dark:text-white tabular-nums truncate">
                          {formatComputedValue(diffAB, itemA.isCurrency || itemB.isCurrency, itemA.isPercent && itemB.isPercent)}
                        </div>
                      </div>
                      <div className="min-[400px]:px-2.5">
                        <div className="text-[10px] text-[#8c716d] dark:text-[#9c8480]">A Share</div>
                        <div className="font-mono text-xs sm:text-[13px] font-bold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                          {combinedAB > 0 ? `${shareA.toFixed(1)}%` : '0%'}
                        </div>
                      </div>
                      <div className="min-[400px]:pl-2.5">
                        <div className="text-[10px] text-[#8c716d] dark:text-[#9c8480]">Ratio (A ÷ B)</div>
                        <div className="font-mono text-xs sm:text-[13px] font-bold text-[#17603c] dark:text-[#86efac] tabular-nums">
                          {ratioAB !== null ? `${ratioAB.toFixed(2)}×` : '—'}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Notes / Bullets */}
                {cardDetail.bullets && cardDetail.bullets.length > 0 && (
                  <section className="shrink-0 space-y-1">
                    <h3 className="font-display text-xs font-bold text-[#2b0a14] dark:text-white">
                      Context &amp; Notes
                    </h3>
                    <ul
                      className={`grid gap-x-4 gap-y-1 ${
                        cardDetail.bullets.length > 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {cardDetail.bullets.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-1.5 text-[11px] text-[#4d3634] dark:text-[#d9c4c0] leading-tight"
                        >
                          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#960d32] dark:bg-[#ff9fb0] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Right Secondary Details Column */}
            <div
              className={`flex flex-col gap-3 xl:gap-2.5 min-w-0 xl:min-h-0 ${
                trendSeriesData.length >= 2 && primaryParsed ? 'xl:col-span-5' : ''
              }`}
            >
              {/* Interactive Donut / Pie Share Breakdown */}
              {chartPositiveSeries.length >= 2 && (
                <section className="shrink-0 rounded-xl border border-[#ebdcd9] dark:border-[#3f1823] p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[13px] font-bold text-[#2b0a14] dark:text-white leading-tight">
                      Composition Share
                    </h3>
                    <span className="text-[10.5px] font-mono text-[#8c716d] dark:text-[#9c8480] tabular-nums">
                      Total {formatComputedValue(totalValue, chartPositiveSeries[0].isCurrency, false)}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-3">
                    <div className="relative w-28 h-28 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartPositiveSeries}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={33}
                            outerRadius={51}
                            paddingAngle={2}
                            strokeWidth={0}
                            onClick={(entry) => {
                              const entryName = entry?.name ? String(entry.name) : '';
                              if (entryName) {
                                setActiveSlice((prev) => (prev === entryName ? null : entryName));
                              }
                            }}
                          >
                            {chartPositiveSeries.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={entry.color}
                                opacity={activeSlice && activeSlice !== entry.name ? 0.35 : 1}
                                className="cursor-pointer transition-opacity"
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: unknown, name: unknown) => {
                              const numVal = Number(value ?? 0);
                              const pct = totalValue > 0 ? ((numVal / totalValue) * 100).toFixed(1) : '0.0';
                              return [
                                `${formatComputedValue(numVal, chartPositiveSeries[0].isCurrency, false)} (${pct}%)`,
                                String(name ?? ''),
                              ];
                            }}
                            contentStyle={{
                              backgroundColor: '#240b13',
                              borderColor: '#4d202b',
                              borderRadius: '10px',
                              fontSize: '11px',
                              color: '#fff',
                            }}
                            itemStyle={{ color: '#fff' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                        <span className="text-[10px] text-[#8c716d] dark:text-[#9c8480] leading-tight truncate max-w-[70px]">
                          {selectedPoint ? selectedPoint.name.split(' ')[0] : 'Combined'}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#2b0a14] dark:text-white tabular-nums mt-0.5">
                          {selectedPoint
                            ? `${((selectedPoint.value / totalValue) * 100).toFixed(0)}%`
                            : '100%'}
                        </span>
                      </div>
                    </div>

                    {/* Clickable Legend List with Left-10% Color Band */}
                    <div
                      className={`w-full sm:w-auto flex-1 min-w-0 grid gap-1.5 sm:gap-1 ${
                        chartPositiveSeries.length > 4
                          ? 'grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      {chartPositiveSeries.map((entry) => {
                        const pct = totalValue > 0 ? (entry.value / totalValue) * 100 : 0;
                        const isActive = activeSlice === entry.name;
                        return (
                          <button
                            key={entry.name}
                            type="button"
                            onClick={() => setActiveSlice((prev) => (prev === entry.name ? null : entry.name))}
                            className={`flex items-stretch overflow-hidden w-full text-left rounded-lg border transition-colors ${
                              isActive
                                ? 'bg-[#fdf2f4] dark:bg-[#3a121f] border-[#e2cfcb] dark:border-[#63293a]'
                                : 'border-[#f0e5e2] dark:border-[#34121d] hover:bg-[#fbf5f3] dark:hover:bg-[#2a0c15]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-[10%] min-w-[6px] shrink-0 transition-opacity ${
                                isActive ? 'opacity-100' : 'opacity-40'
                              }`}
                              style={{ backgroundColor: entry.color }}
                            />
                            <div className="flex-1 min-w-0 flex items-center justify-between gap-1.5 py-1 pl-2 pr-2">
                              <span className="text-[10.5px] font-medium text-[#2b0a14] dark:text-[#f0e4e2] truncate">
                                {entry.name}
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-[#6b524f] dark:text-[#d9c4c0] tabular-nums shrink-0">
                                {pct.toFixed(1)}%
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* Hairline-Divided Key-Value Breakdown */}
              {cardDetail.fields && cardDetail.fields.length > 0 && (
                <section className="rounded-xl border border-[#ebdcd9] dark:border-[#3f1823] p-3 space-y-1 shrink-0">
                  <h3 className="font-display text-[13px] font-bold text-[#2b0a14] dark:text-white leading-tight pb-0.5">
                    Metric Breakdown
                  </h3>
                  <dl
                    className={
                      cardDetail.fields.length > 5
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-5'
                        : 'divide-y divide-[#f0e5e2] dark:divide-[#34121d]'
                    }
                  >
                    {cardDetail.fields.map((field) => {
                      const valClass =
                        field.tone === 'green'
                          ? 'font-mono text-[#17603c] dark:text-[#86efac]'
                          : field.tone === 'danger'
                          ? 'font-mono text-[#b42318] dark:text-[#fca5a5]'
                          : field.tone === 'brand'
                          ? 'font-mono text-[#960d32] dark:text-[#ff9fb0]'
                          : field.tone === 'mono'
                          ? 'font-mono text-[#2b0a14] dark:text-white'
                          : 'text-[#2b0a14] dark:text-white';

                      return (
                        <div
                          key={field.label}
                          className={`flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-2 gap-y-0.5 py-1.5 ${
                            cardDetail.fields && cardDetail.fields.length > 5
                              ? 'border-b border-[#f0e5e2] dark:border-[#34121d]'
                              : ''
                          }`}
                        >
                          <dt className="text-[11.5px] text-[#6b524f] dark:text-[#b39a96] break-words sm:truncate">
                            {field.label}
                          </dt>
                          <dd className={`text-[11.5px] font-semibold tabular-nums text-right shrink-0 ${valClass}`}>
                            {field.value}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              )}

              {/* Notes fallback when no trend graph */}
              {!(trendSeriesData.length >= 2 && primaryParsed) && cardDetail.bullets && cardDetail.bullets.length > 0 && (
                <section className="space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                    Context &amp; Notes
                  </h3>
                  <ul className="space-y-1.5">
                    {cardDetail.bullets.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-[#4d3634] dark:text-[#d9c4c0] leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#960d32] dark:bg-[#ff9fb0] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Quick Actions */}
              {cardDetail.quickActions && cardDetail.quickActions.length > 0 && (
                <section className="space-y-2">
                  <div className="text-xs font-semibold text-[#6b524f] dark:text-[#b39a96]">
                    {cardDetail.quickActionsLabel ?? 'Quick Actions'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cardDetail.quickActions.map((qa) => (
                      <button
                        key={qa.label}
                        type="button"
                        onClick={qa.onClick}
                        className={`flex-1 min-w-[96px] py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                          qa.active
                            ? 'bg-[#960d32] text-white border-[#960d32]'
                            : 'bg-[#fbf5f3] dark:bg-[#2a0c15] text-[#2b0a14] dark:text-[#fbf5f3] border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32]'
                        }`}
                      >
                        {qa.label}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Pinned Footer */}
        <footer className="px-4 sm:px-5 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] border-t border-[#ebdcd9] dark:border-[#3f1823] bg-[#fbf5f3] dark:bg-[#16050a] flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={closeCardDetail}
            className="flex-1 sm:flex-none h-9 px-4 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] text-xs font-medium text-[#4d3634] dark:text-[#ebdcd9] transition-colors whitespace-nowrap"
          >
            Close
          </button>
          {cardDetail.actionLabel && (cardDetail.onAction || cardDetail.actionPath) && (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="flex-1 sm:flex-none justify-center h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{cardDetail.actionLabel}</span>
              <FiIcon name="arrow-small-right" size="sm" />
            </button>
          )}
        </footer>
      </aside>
    </div>
  );
}
