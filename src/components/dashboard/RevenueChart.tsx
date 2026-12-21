import { useState } from 'react';
import { CHART_SERIES } from '../../data/mockData';
import type { ChartPeriod } from '../../types/admin';
import { useAdmin } from '../../context/AdminContext';
import { AnimatedNumber } from '../common/AnimatedNumber';

export function RevenueChart() {
  const { showToast } = useAdmin();
  const [period, setPeriod] = useState<ChartPeriod>('weekly');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const series = CHART_SERIES[period];
  const activePoint =
    selectedIndex !== null && series.points[selectedIndex]
      ? series.points[selectedIndex]
      : series.points[series.points.length - 1];

  const handlePeriodChange = (next: ChartPeriod) => {
    setPeriod(next);
    setSelectedIndex(null);
    showToast(`Chart switched to ${next} view`);
  };

  return (
    <section
      id="revenue-chart"
      className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Gross Revenue & Booking Trend
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            {activePoint.label}:{' '}
            <span className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
              <AnimatedNumber value={activePoint.grossRevenue} />
            </span>{' '}
            Gross ·{' '}
            <span className="font-mono tabular-nums">
              <AnimatedNumber value={activePoint.bookings} />
            </span>{' '}
            bookings
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chart granularity"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['weekly', 'monthly', 'quarterly'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={period === mode}
              onClick={() => handlePeriodChange(mode)}
              className={`px-2.5 py-1 rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                period === mode
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Area with Y-axis + Non-Distorted Plot */}
      <div className="flex gap-2 sm:gap-3">
        {/* Y-Axis Labels */}
        <div className="flex flex-col justify-between text-[10px] font-mono text-[#8c716d] dark:text-[#b39a96] tabular-nums pb-6 pt-1 select-none shrink-0 text-right">
          <span>₹0.09</span>
          <span>₹0.04</span>
          <span>₹0.00</span>
        </div>

        {/* Plot Canvas + X-Axis */}
        <div className="flex-1 min-w-0">
          <div className="relative h-40 sm:h-48 lg:h-52 w-full">
            <svg
              className="w-full h-full block"
              viewBox="0 0 600 150"
              preserveAspectRatio="none"
              role="img"
              aria-label="Gross revenue trend area chart"
            >
              <line
                x1="0"
                y1="25"
                x2="600"
                y2="25"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="text-[#f5ecea] dark:text-[#3a121f]"
              />
              <line
                x1="0"
                y1="80"
                x2="600"
                y2="80"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="text-[#f5ecea] dark:text-[#3a121f]"
              />
              <line
                x1="0"
                y1="135"
                x2="600"
                y2="135"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="text-[#ebdcd9] dark:text-[#4d202b]"
              />

              <path
                key={`area-${period}`}
                d={series.areaPath}
                className="chart-area-rise fill-[#ffe4ea]/55 dark:fill-[#960d32]/25"
              />
              <path
                key={`line-${period}`}
                d={series.linePath}
                fill="none"
                stroke="#960d32"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="chart-line-reveal"
              />
            </svg>

            {/* True Circular Data Point Buttons (Never Distorted) */}
            {series.points.map((pt, idx) => {
              const isSelected = activePoint.label === pt.label;
              const leftPct = (pt.x / 600) * 100;
              const topPct = (pt.y / 150) * 100;

              return (
                <button
                  key={`${period}-${pt.label}`}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    showToast(
                      `${pt.label} 2026: ${pt.grossRevenue} Gross · ${pt.bookings} bookings`,
                    );
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    animationDelay: `${160 + idx * 80}ms`,
                  }}
                  aria-label={`${pt.label}: ${pt.grossRevenue} Gross, ${pt.bookings} bookings`}
                  className="chart-dot-pop absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f] group"
                >
                  <span
                    className={`rounded-full transition-transform group-hover:scale-125 ${
                      isSelected
                        ? 'w-3.5 h-3.5 bg-[#960d32] border-2 border-white dark:border-[#240b13] shadow-sm'
                        : 'w-3 h-3 bg-white dark:bg-[#240b13] border-2 border-[#960d32]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex justify-between text-[11px] font-mono text-[#8c716d] dark:text-[#b39a96] pt-2 tabular-nums">
            <span>Jul</span>
            <span>Aug</span>
            <span>Sep</span>
            <span>Oct</span>
            <span>Nov</span>
            <span>Dec 17</span>
          </div>
        </div>
      </div>
    </section>
  );
}
