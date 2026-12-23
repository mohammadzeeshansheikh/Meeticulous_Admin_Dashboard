import { useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { BookingsTable } from '../components/dashboard/BookingsTable';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import type { BookingStatus } from '../types/admin';

const BOOKINGS_TREND_SERIES = [
  {
    key: 'total',
    label: 'Total Bookings',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [6, 11, 9, 14, 12, 16, 13],
      '30d': [14, 22, 19, 28, 34, 25, 39, 31],
      '90d': [42, 58, 54, 71, 86, 78, 94, 92],
      mtd: [12, 18, 15, 24, 21, 27, 23],
    },
  },
  {
    key: 'paid',
    label: 'Paid / Completed',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [5, 9, 7, 11, 10, 13, 11],
      '30d': [11, 18, 15, 23, 28, 20, 32, 26],
      '90d': [34, 48, 44, 59, 72, 65, 79, 76],
      mtd: [10, 15, 12, 20, 17, 22, 19],
    },
  },
  {
    key: 'pending',
    label: 'Pending / Cancelled',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [1, 2, 2, 3, 2, 3, 2],
      '30d': [3, 4, 4, 5, 6, 5, 7, 5],
      '90d': [8, 10, 10, 12, 14, 13, 15, 16],
      mtd: [2, 3, 3, 4, 4, 5, 4],
    },
  },
];

export function BookingsPage() {
  const { bookings, excludeTest, exportDashboardCsv, openCardDetail, showToast } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');

  const visible = bookings.filter((b) => (excludeTest ? !b.isTest : true));
  const totalCount = visible.length;
  const paidCount = visible.filter((b) => b.status === 'Completed').length;
  const pendingCount = visible.filter((b) => b.status === 'Pending').length;
  const cancelledCount = visible.filter((b) => b.status === 'Cancelled').length;
  const disputedCount = 0;

  const paidPct = totalCount > 0 ? Math.round((paidCount / totalCount) * 1000) / 10 : 0;
  const pendingPct = totalCount > 0 ? Math.round((pendingCount / totalCount) * 1000) / 10 : 0;

  const statusSegments = [
    {
      key: 'all' as const,
      label: 'Total',
      count: totalCount,
      icon: 'apps',
      textClass: 'text-[#2b0a14] dark:text-white',
    },
    {
      key: 'Completed' as const,
      label: 'Paid',
      count: paidCount,
      icon: 'check-circle',
      textClass: 'text-[#960d32] dark:text-[#ff9fb0]',
    },
    {
      key: 'Pending' as const,
      label: 'Pending',
      count: pendingCount,
      icon: 'clock',
      textClass: 'text-[#4d3634] dark:text-[#d9c4c0]',
    },
    {
      key: 'Cancelled' as const,
      label: 'Cancelled',
      count: cancelledCount,
      icon: 'cross-circle',
      textClass: 'text-[#b42318] dark:text-[#fca5a5]',
    },
    {
      key: 'disputed' as const,
      label: 'Disputed',
      count: disputedCount,
      icon: 'shield-exclamation',
      textClass: 'text-[#960d32] dark:text-[#ff9fb0]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Bookings
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            Booking volume, payment settlement breakdown, and dispute tracking
          </p>
        </div>

        <button
          type="button"
          onClick={exportDashboardCsv}
          className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="download" size="xs" />
          <span>Export Bookings CSV</span>
        </button>
      </div>

      {/* Booking Status Breakdown */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                Booking Status Breakdown
              </span>
              <p className="text-[11px] text-[#8c716d] dark:text-[#b39a96] mt-0.5">
                Click any status segment to filter Recent Bookings below
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
              {paidPct}% Paid · {pendingPct}% Pending
            </span>
          </div>

          {/* 5 Interactive Metric Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {statusSegments.map((item) => {
              const active = item.key !== 'disputed' && statusFilter === item.key;
              const pct = totalCount > 0 ? Math.round((item.count / totalCount) * 1000) / 10 : 0;
              return (
                <div
                  key={item.label}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (item.key === 'disputed') {
                      showToast('0 open booking disputes');
                      return;
                    }
                    setStatusFilter(item.key);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (item.key !== 'disputed') setStatusFilter(item.key);
                    }
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#ffe4ea] dark:bg-[#5c0820] border-[#e0506f] ring-2 ring-[#e0506f]/60'
                      : 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#e0506f]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-[#6b524f] dark:text-[#d9c4c0] truncate">
                      {item.label}
                    </span>
                    <DetailsTrigger
                      label="Info"
                      onClick={() =>
                        openCardDetail({
                          title: `${item.label} Bookings`,
                          subtitle: 'Booking Status Breakdown',
                          badge: `${pct}% of total`,
                          badgeTone: item.key === 'Completed' ? 'green' : item.key === 'Cancelled' ? 'danger' : 'brand',
                          icon: item.icon,
                          metricValue: item.count,
                          metricCaption: `${item.count} of ${totalCount} ${excludeTest ? 'non-test' : 'all'} bookings`,
                          fields: [
                            { label: 'Share of Total', value: `${pct}%`, tone: 'mono' },
                            { label: 'Paid Bookings', value: paidCount, tone: 'green' },
                            { label: 'Pending Payment', value: pendingCount, tone: 'brand' },
                            { label: 'Cancelled', value: cancelledCount, tone: 'danger' },
                          ],
                          actionLabel: item.key === 'disputed' ? 'Open Disputes' : `Filter ${item.label}`,
                          actionPath: item.key === 'disputed' ? '/support/disputes' : undefined,
                          onAction: item.key !== 'disputed' ? () => setStatusFilter(item.key) : undefined,
                        })
                      }
                    />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-md bg-white/80 dark:bg-[#2a0c15] border border-[#ebdcd9]/80 dark:border-[#4d202b] flex items-center justify-center shrink-0">
                      <FiIcon name={item.icon} size="xs" className={item.textClass} />
                    </span>
                    <div className={`font-mono text-xl font-bold tabular-nums ${item.textClass}`}>
                      <AnimatedNumber value={item.count} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
      </section>

      <AnalyticsExplorerChart
        title="Booking Volume & Settlement Trend"
        subtitle="Compare total, paid, and pending bookings across any date and time"
        series={BOOKINGS_TREND_SERIES}
        defaultActiveKeys={['total', 'paid', 'pending']}
        defaultRange="30d"
        annotations={[
          { index: 4, label: 'Creator promo', note: 'Weekend session campaign increased completed bookings.' },
        ]}
      />

      <BookingsTable
        title="Recent Bookings"
        subtitle="Click any booking row to see fee details, guest info, or update status"
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
    </div>
  );
}
