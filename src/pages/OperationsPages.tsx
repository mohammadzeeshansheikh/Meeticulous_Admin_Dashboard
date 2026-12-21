import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';

const OPS_BOOKINGS_SERIES = [
  {
    key: 'all',
    label: 'All Bookings',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [9, 14, 11, 17, 15, 19, 14],
      '30d': [18, 26, 22, 31, 29, 36, 28, 34],
      '90d': [48, 62, 58, 74, 81, 76, 89, 87],
      mtd: [14, 19, 16, 24, 21, 26, 22],
    },
  },
  {
    key: 'completed',
    label: 'Completed',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [7, 11, 9, 14, 12, 16, 12],
      '30d': [14, 21, 18, 25, 24, 30, 23, 28],
      '90d': [39, 51, 47, 61, 66, 62, 73, 71],
      mtd: [11, 16, 13, 20, 17, 22, 18],
    },
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [2, 3, 2, 3, 3, 3, 2],
      '30d': [4, 5, 4, 6, 5, 6, 5, 6],
      '90d': [9, 11, 11, 13, 15, 14, 16, 16],
      mtd: [3, 3, 3, 4, 4, 4, 4],
    },
  },
];

interface OpsBookingRow {
  id: string;
  status: 'Completed' | 'Cancelled' | 'Confirmed';
  service: string;
  duration: string;
  host: string;
  hostHandle: string;
  customer: string;
  customerEmail: string;
  dateTime: string;
  amount: string;
  payment: string;
  revenue: string;
}

const OPS_BOOKINGS: OpsBookingRow[] = [
  {
    id: '#13592000',
    status: 'Completed',
    service: 'Payment Test (team only)',
    duration: '30 min',
    host: 'Tithi',
    hostHandle: '@tithi',
    customer: 'Shubham Datarkar',
    customerEmail: 'sndatarkar@gmail.com',
    dateTime: 'Wed, 16 Dec, 2026 · 09:00 am',
    amount: '₹1',
    payment: 'Received',
    revenue: '₹0.09',
  },
  {
    id: '#2F617056',
    status: 'Cancelled',
    service: 'Personal training session',
    duration: '30 min',
    host: 'Tithi',
    hostHandle: '@tithi',
    customer: 'Shubham Datarkar',
    customerEmail: 'sndatarkar@gmail.com',
    dateTime: 'Wed, 16 Dec, 2026 · 03:00 pm',
    amount: '₹100',
    payment: '—',
    revenue: '₹9',
  },
  {
    id: '#6D625021',
    status: 'Cancelled',
    service: 'Resume + Portfolio Review',
    duration: '30 min',
    host: 'Aastha Nikhare',
    hostHandle: '@aastha-nikhare',
    customer: 'Shubham Datarkar',
    customerEmail: 'sndatarkar@gmail.com',
    dateTime: 'Wed, 16 Dec, 2026 · 09:00 am',
    amount: '₹799',
    payment: '—',
    revenue: '₹8.47',
  },
  {
    id: '#8D636668',
    status: 'Cancelled',
    service: 'Growth Sprint Workshop',
    duration: '60 min',
    host: 'Shubham Datarkar',
    hostHandle: '@sndatarkar',
    customer: 'Aastha Nikhare',
    customerEmail: 'nikhareaastha@gmail.com',
    dateTime: 'Wed, 16 Dec, 2026 · 09:00 am',
    amount: '₹1,099',
    payment: '—',
    revenue: '₹98.38',
  },
  {
    id: '#4D734631',
    status: 'Cancelled',
    service: 'Career Guidance Session',
    duration: '30 min',
    host: 'Aastha Nikhare',
    hostHandle: '@aastha-nikhare',
    customer: 'Shubham Datarkar',
    customerEmail: 'sndatarkar@gmail.com',
    dateTime: 'Fri, 11 Dec, 2026 · 12:00 pm',
    amount: '₹1,010',
    payment: '—',
    revenue: '₹8.47',
  },
  {
    id: '#B959581C',
    status: 'Completed',
    service: 'Meeticulous Demo',
    duration: '15 min',
    host: 'Shubham Datarkar',
    hostHandle: '@sndatarkar',
    customer: 'Sakshi Milmile',
    customerEmail: 'sakshimilmile23@gmail.com',
    dateTime: 'Fri, 11 Dec, 2026 · 12:00 pm',
    amount: '₹0',
    payment: 'Received',
    revenue: '₹0',
  },
  {
    id: '#7B1760A0',
    status: 'Completed',
    service: 'Meeticulous Demo',
    duration: '15 min',
    host: 'Shubham Datarkar',
    hostHandle: '@sndatarkar',
    customer: 'Write2 Test Guest',
    customerEmail: 'write2sndatarkar@gmail.com',
    dateTime: 'Fri, 11 Dec, 2026 · 09:00 am',
    amount: '₹0',
    payment: 'Received',
    revenue: '₹0',
  },
  {
    id: '#EE2E2953',
    status: 'Completed',
    service: 'Code review',
    duration: '30 min',
    host: 'Aastha Nikhare',
    hostHandle: '@aastha-nikhare',
    customer: 'Shubham Datarkar',
    customerEmail: 'sndatarkar@gmail.com',
    dateTime: 'Mon, 7 Dec, 2026 · 04:00 pm',
    amount: '₹0',
    payment: 'Received',
    revenue: '₹0',
  },
];

export function OperationsBookingsPage() {
  const { openCardDetail, exportDashboardCsv } = useAdmin();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<
    'All' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Disputed' | 'Abandoned'
  >('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OPS_BOOKINGS.filter((b) => {
      if (filter === 'Completed' && b.status !== 'Completed') return false;
      if (filter === 'Cancelled' && b.status !== 'Cancelled') return false;
      if (filter === 'Confirmed' && b.status !== 'Confirmed') return false;
      if (filter === 'Disputed' || filter === 'Abandoned') return false;
      if (
        q &&
        !b.id.toLowerCase().includes(q) &&
        !b.service.toLowerCase().includes(q) &&
        !b.host.toLowerCase().includes(q) &&
        !b.customer.toLowerCase().includes(q) &&
        !b.customerEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, filter]);

  const pagination = usePagination(filtered, 5, `${filter}|${search}`);
  const displayed = pagination.pageItems;

  const tabs = [
    { key: 'All' as const, label: 'All', count: 87 },
    { key: 'Confirmed' as const, label: 'Confirmed', count: 0 },
    { key: 'Completed' as const, label: 'Completed', count: 71 },
    { key: 'Cancelled' as const, label: 'Cancelled', count: 16 },
    { key: 'Disputed' as const, label: 'Disputed', count: 0 },
    { key: 'Abandoned' as const, label: 'Abandoned', count: 0 },
  ];

  const completedPct = 81.6;
  const cancelledPct = 18.4;

  const inspectBooking = (b: OpsBookingRow) => {
    openCardDetail({
      title: `${b.id} · ${b.service}`,
      subtitle: `${b.host} (${b.hostHandle}) → ${b.customer}`,
      badge: b.status,
      badgeTone: b.status === 'Completed' ? 'green' : b.status === 'Cancelled' ? 'danger' : 'brand',
      icon: 'calendar-check',
      metricValue: b.amount,
      metricCaption: `Payment: ${b.payment} · Platform Revenue: ${b.revenue}`,
      tone: b.status === 'Completed' ? 'green' : b.status === 'Cancelled' ? 'danger' : 'default',
      fields: [
        { label: 'Booking ID', value: b.id, tone: 'mono' },
        { label: 'Duration', value: b.duration, tone: 'mono' },
        { label: 'Date & Time', value: b.dateTime, tone: 'mono' },
        { label: 'Host', value: `${b.host} (${b.hostHandle})` },
        { label: 'Customer', value: b.customer },
        { label: 'Customer Email', value: b.customerEmail },
        { label: 'Payment Status', value: b.payment, tone: b.payment === 'Received' ? 'green' : 'mono' },
        { label: 'Platform Revenue', value: b.revenue, tone: 'brand' },
      ],
      actionLabel: 'Open Bookings Analytics',
      actionPath: '/bookings',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Bookings
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Search, triage, and manage every booking across all hosts.
          </p>
        </div>

        <button
          type="button"
          onClick={exportDashboardCsv}
          className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="download" size="xs" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="All Bookings"
          value={87}
          icon="calendar-check"
          tone="blue"
          trend="71 done"
          trendDirection="up"
          trendLabel="· 16 cancelled"
          sparkline="up"
          onClick={() =>
            openCardDetail({
              title: 'All Bookings',
              subtitle: 'All-time Operations Volume',
              badge: 'All-time',
              badgeTone: 'brand',
              icon: 'calendar-check',
              metricValue: 87,
              metricCaption: '71 completed · 16 cancelled',
              description:
                'Cumulative booking sessions tracked across all hosts and service categories.',
              fields: [
                { label: 'Completed Sessions', value: 71, tone: 'green' },
                { label: 'Cancelled Sessions', value: 16, tone: 'danger' },
                { label: 'Active Disputes', value: 0, tone: 'green' },
                { label: 'Abandoned Checkouts', value: 0, tone: 'mono' },
              ],
            })
          }
        />

        <KpiStatCard
          label="Completion Rate"
          value={`${completedPct}%`}
          icon="check-circle"
          tone="green"
          trend="Healthy"
          trendDirection="up"
          trendLabel={`${cancelledPct}% cancelled`}
          sparkline="climb"
          onClick={() =>
            openCardDetail({
              title: 'Completion Rate',
              subtitle: 'Session Delivery Reliability',
              badge: 'Healthy',
              badgeTone: 'green',
              icon: 'check-circle',
              metricValue: `${completedPct}%`,
              metricCaption: `${cancelledPct}% cancelled`,
              tone: 'green',
              description:
                'Share of scheduled bookings completed successfully without cancellation or dispute.',
              fields: [
                { label: 'Completed Share', value: `${completedPct}%`, tone: 'green' },
                { label: 'Cancelled Share', value: `${cancelledPct}%`, tone: 'danger' },
              ],
            })
          }
        />

        <KpiStatCard
          label="Sample Gross Volume"
          value="₹3,009"
          icon="indian-rupee-sign"
          tone="amber"
          trend="8 sessions"
          trendDirection="up"
          trendLabel="listed subtotal"
          sparkline="wave"
          onClick={() =>
            openCardDetail({
              title: 'Sample Gross Volume',
              subtitle: 'Listed Booking Subtotal',
              badge: 'Listed',
              badgeTone: 'neutral',
              icon: 'indian-rupee-sign',
              metricValue: '₹3,009',
              metricCaption: 'Across recent 8 sessions',
              description:
                'Combined gross ticket value across the 8 most recent operational bookings shown in the table below.',
              fields: [
                { label: 'Sessions Listed', value: OPS_BOOKINGS.length, tone: 'mono' },
                { label: 'Completed Value', value: '₹1', tone: 'green' },
              ],
            })
          }
        />

        <KpiStatCard
          label="Disputes"
          value={0}
          icon="triangle-warning"
          tone="brand"
          trend="Clear"
          trendDirection="up"
          trendLabel="0 abandoned · 0 escalations"
          sparkline="flat"
          onClick={() =>
            openCardDetail({
              title: 'Disputes',
              subtitle: 'Escalations & Holds',
              badge: 'Clear',
              badgeTone: 'green',
              icon: 'triangle-warning',
              metricValue: 0,
              metricCaption: '0 abandoned · 0 escalations',
              tone: 'green',
              description:
                'All bookings are free of payment disputes, host holds, or customer escalations.',
              actionLabel: 'Open Disputes',
              actionPath: '/support/disputes',
            })
          }
        />
      </div>

      {/* Operations Throughput Trend */}
      <AnalyticsExplorerChart
        title="Operations Booking Throughput"
        subtitle="Compare total, completed, and cancelled sessions across any date and time"
        series={OPS_BOOKINGS_SERIES}
        defaultActiveKeys={['all', 'completed', 'cancelled']}
        defaultRange="30d"
      />

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Booking ID, host, customer, or email..."
            aria-label="Search bookings"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">{tab.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bookings Ledger */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
              No bookings in {filter}
            </div>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
              Try clearing your search or selecting another status tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('All');
                setSearch('');
              }}
              className="mt-2 h-8 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:border-[#960d32]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {displayed.map((b) => (
                <div
                  key={b.id}
                  onClick={() => inspectBooking(b)}
                  className="p-4 space-y-2 cursor-pointer hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#2b0a14] dark:text-white">
                      {b.id}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        b.status === 'Completed'
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          : 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    {b.service} · <span className="text-[#6b524f] font-normal">{b.duration}</span>
                  </div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                    {b.host} → {b.customer} · {b.dateTime}
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-0.5">
                    <span className="font-mono text-[#6b524f] dark:text-[#b39a96]">
                      Payment: {b.payment}
                    </span>
                    <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                      {b.amount} · Rev {b.revenue}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <tr>
                    <th className="px-4 py-2.5">Booking ID</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-4 py-2.5">Host</th>
                    <th className="px-4 py-2.5">Customer</th>
                    <th className="px-4 py-2.5">Date &amp; Time</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Payment</th>
                    <th className="px-4 py-2.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {displayed.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => inspectBooking(b)}
                      className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">
                        {b.id}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap ${
                            b.status === 'Completed'
                              ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                              : 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                          }`}
                        >
                          {b.status === 'Completed' && <FiIcon name="check-circle" size="xs" />}
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#2b0a14] dark:text-white">{b.service}</div>
                        <div className="text-[11px] text-[#8c716d]">{b.duration}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#2b0a14] dark:text-white">{b.host}</div>
                        <div className="text-[11px] text-[#8c716d]">{b.hostHandle}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#2b0a14] dark:text-white">{b.customer}</div>
                        <div className="text-[11px] text-[#8c716d]">{b.customerEmail}</div>
                      </td>
                      <td className="px-4 py-3 text-[11px] font-mono text-[#6b524f] dark:text-[#d9c4c0] whitespace-nowrap tabular-nums">
                        {b.dateTime}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                        {b.amount}
                      </td>
                      <td className="px-4 py-3">
                        {b.payment === 'Received' ? (
                          <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]">
                            Received
                          </span>
                        ) : (
                          <span className="text-[#8c716d]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-right font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                        {b.revenue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <PaginationBar
              page={pagination.page}
              pageSize={pagination.pageSize}
              totalItems={pagination.totalItems}
              totalPages={pagination.totalPages}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="bookings"
            />
          </>
        )}
      </section>
    </div>
  );
}

interface ServiceListingRow {
  id: string;
  title: string;
  category: string;
  duration: string;
  mode: 'Video' | 'Audio' | 'Async';
  host: string;
  hostHandle: string;
  price: string;
  status: 'Active' | 'Paused';
}

const PLATFORM_SERVICES: ServiceListingRow[] = [
  {
    id: 'srv-1',
    title: 'Resume + Portfolio Review',
    category: 'Career Coach',
    duration: '30 min',
    mode: 'Video',
    host: 'Aastha Nikhare',
    hostHandle: '@aastha-nikhare',
    price: '₹799',
    status: 'Active',
  },
  {
    id: 'srv-2',
    title: 'Growth Sprint Workshop',
    category: 'Product Mentor',
    duration: '60 min',
    mode: 'Video',
    host: 'Shubham Datarkar',
    hostHandle: '@sndatarkar',
    price: '₹1,099',
    status: 'Active',
  },
  {
    id: 'srv-3',
    title: 'Career Guidance Session',
    category: 'Career Coach',
    duration: '30 min',
    mode: 'Video',
    host: 'Aastha Nikhare',
    hostHandle: '@aastha-nikhare',
    price: '₹1,010',
    status: 'Active',
  },
  {
    id: 'srv-4',
    title: '1:1 Code & Architecture Review',
    category: 'AI Trainer',
    duration: '30 min',
    mode: 'Video',
    host: 'Shubham Datarkar',
    hostHandle: '@sndatarkar',
    price: '₹499',
    status: 'Active',
  },
  {
    id: 'srv-5',
    title: 'Personal training session',
    category: 'Fitness Coach',
    duration: '30 min',
    mode: 'Video',
    host: 'Tithi',
    hostHandle: '@tithi',
    price: '₹100',
    status: 'Paused',
  },
];

export function ServicesPage() {
  const navigate = useNavigate();
  const { showToast, openCardDetail } = useAdmin();
  const [services, setServices] = useState<ServiceListingRow[]>(PLATFORM_SERVICES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Paused'>('All');

  const filtered = services.filter((s) => {
    if (statusFilter !== 'All' && s.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (
      q &&
      !s.title.toLowerCase().includes(q) &&
      !s.host.toLowerCase().includes(q) &&
      !s.category.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
  const servicePagination = usePagination(filtered, 5, `${statusFilter}|${search}`);
  const displayedServices = servicePagination.pageItems;

  const toggleStatus = (id: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    );
    showToast('Updated service visibility');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            All Services
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            {services.length} bookable services moderated across active hosts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/operations/categories')}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="tags" size="xs" />
          <span>Service Categories</span>
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Services"
          value={services.length}
          icon="layers"
          tone="blue"
          trend="4 categories"
          trendDirection="up"
          trendLabel="published"
          sparkline="wave"
        />
        <KpiStatCard
          label="Live & Active"
          value={services.filter((s) => s.status === 'Active').length}
          icon="check-circle"
          tone="green"
          trend="Active"
          trendDirection="up"
          trendLabel="accepting instant slots"
          sparkline="up"
        />
        <KpiStatCard
          label="Avg Ticket Price"
          value="₹701"
          icon="indian-rupee-sign"
          tone="amber"
          trend="₹100–₹1,099"
          trendDirection="neutral"
          trendLabel="price range"
          sparkline="steady"
        />
        <KpiStatCard
          label="Moderation Flags"
          value={0}
          icon="shield-exclamation"
          tone="brand"
          trend="Clear"
          trendDirection="up"
          trendLabel="all listings compliant"
          sparkline="flat"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-52 max-w-md">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search service, category, or host..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          />
        </div>

        <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
          {(['All', 'Active', 'Paused'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Services Table */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center mb-3">
              <FiIcon name="layers" size="lg" />
            </div>
            <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
              No matching services
            </div>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-1">
              Clear your search filter to see all platform listings.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <tr>
                  <th className="px-5 py-2.5">Service</th>
                  <th className="px-5 py-2.5">Service Category</th>
                  <th className="px-5 py-2.5">Duration · Mode</th>
                  <th className="px-5 py-2.5">Host</th>
                  <th className="px-5 py-2.5 text-right">Price</th>
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {displayedServices.map((s) => (
                  <tr
                    key={s.id}
                    tabIndex={0}
                    onClick={() =>
                      openCardDetail({
                        title: s.title,
                        subtitle: `${s.host} (${s.hostHandle}) · ${s.category}`,
                        badge: s.status,
                        badgeTone: s.status === 'Active' ? 'green' : 'neutral',
                        icon: 'briefcase',
                        metricValue: s.price,
                        metricCaption: `${s.duration} · ${s.mode}`,
                        description: `Service listing offered by ${s.host} under the ${s.category} category.`,
                        fields: [
                          { label: 'Service ID', value: s.id, tone: 'mono' },
                          { label: 'Category', value: s.category, tone: 'default' },
                          { label: 'Host', value: s.host, tone: 'default' },
                          { label: 'Handle', value: s.hostHandle, tone: 'mono' },
                          { label: 'Duration & Mode', value: `${s.duration} · ${s.mode}`, tone: 'mono' },
                          { label: 'Price', value: s.price, tone: 'green' },
                          { label: 'Status', value: s.status, tone: s.status === 'Active' ? 'green' : 'default' },
                        ],
                        bullets: [
                          s.status === 'Active'
                            ? 'Listing is live and discoverable for guest bookings.'
                            : 'Listing is paused and temporarily hidden from guest booking.',
                        ],
                        actionLabel: 'View Bookings',
                        actionPath: '/operations/bookings',
                      })
                    }
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        openCardDetail({
                          title: s.title,
                          subtitle: `${s.host} (${s.hostHandle}) · ${s.category}`,
                          badge: s.status,
                          badgeTone: s.status === 'Active' ? 'green' : 'neutral',
                          icon: 'briefcase',
                          metricValue: s.price,
                          metricCaption: `${s.duration} · ${s.mode}`,
                          description: `Service listing offered by ${s.host} under the ${s.category} category.`,
                          fields: [
                            { label: 'Service ID', value: s.id, tone: 'mono' },
                            { label: 'Category', value: s.category, tone: 'default' },
                            { label: 'Host', value: s.host, tone: 'default' },
                            { label: 'Handle', value: s.hostHandle, tone: 'mono' },
                            { label: 'Duration & Mode', value: `${s.duration} · ${s.mode}`, tone: 'mono' },
                            { label: 'Price', value: s.price, tone: 'green' },
                            { label: 'Status', value: s.status, tone: s.status === 'Active' ? 'green' : 'default' },
                          ],
                          bullets: [
                            s.status === 'Active'
                              ? 'Listing is live and discoverable for guest bookings.'
                              : 'Listing is paused and temporarily hidden from guest booking.',
                          ],
                          actionLabel: 'View Bookings',
                          actionPath: '/operations/bookings',
                        });
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">
                      {s.title}
                    </td>
                    <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{s.category}</td>
                    <td className="px-5 py-3 font-mono text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                      {s.duration} · {s.mode}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-[#2b0a14] dark:text-white">{s.host}</div>
                      <div className="text-[11px] text-[#8c716d]">{s.hostHandle}</div>
                    </td>
                    <td className="px-5 py-3 font-mono text-right font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                      {s.price}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          s.status === 'Active'
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#d9c4c0]'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStatus(s.id);
                        }}
                        className="px-2.5 py-1 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#960d32] dark:text-[#ff9fb0] hover:border-[#960d32]"
                      >
                        {s.status === 'Active' ? 'Pause' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar
          page={servicePagination.page}
          pageSize={servicePagination.pageSize}
          totalItems={servicePagination.totalItems}
          totalPages={servicePagination.totalPages}
          onPageChange={servicePagination.setPage}
          onPageSizeChange={servicePagination.setPageSize}
          itemLabel="services"
        />
      </section>
    </div>
  );
}

interface CategoryItem {
  id: string;
  profession: string;
  service: string;
  status: 'Active' | 'Draft';
  inUse: number;
  order: number;
}

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'c1', profession: 'Career Coach', service: 'Resume + Portfolio Review', status: 'Active', inUse: 8, order: 1 },
  { id: 'c2', profession: 'Career Coach', service: 'Career Guidance Session', status: 'Active', inUse: 11, order: 2 },
  { id: 'c3', profession: 'Career Coach', service: 'Mock Technical Interview', status: 'Active', inUse: 5, order: 3 },
  { id: 'c4', profession: 'AI Trainer', service: 'AI Workflow Audit', status: 'Active', inUse: 4, order: 1 },
  { id: 'c5', profession: 'AI Trainer', service: 'Prompt Engineering Clinic', status: 'Draft', inUse: 0, order: 2 },
  { id: 'c6', profession: 'Product Mentor', service: 'Product Discovery Audit', status: 'Active', inUse: 6, order: 1 },
];

export function ServiceCategoriesPage() {
  const { showToast } = useAdmin();
  const [profession, setProfession] = useState<string>('All');
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newProf, setNewProf] = useState('Career Coach');
  const [customProf, setCustomProf] = useState('');
  const [newStatus, setNewStatus] = useState<'Active' | 'Draft'>('Active');
  const [newOrder, setNewOrder] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const professions = useMemo(
    () => Array.from(new Set(categories.map((c) => c.profession))),
    [categories]
  );

  const visible =
    profession === 'All' ? categories : categories.filter((c) => c.profession === profession);
  const categoryPagination = usePagination(visible, 5, profession);
  const displayedCategories = categoryPagination.pageItems;

  const targetProfession = newProf === '__custom__' ? customProf.trim() : newProf;

  const resetForm = () => {
    setNewName('');
    setNewProf(professions[0] ?? 'Career Coach');
    setCustomProf('');
    setNewStatus('Active');
    setNewOrder('');
    setNewNotes('');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !targetProfession) return;
    const defaultOrder = categories.filter((x) => x.profession === targetProfession).length + 1;
    const parsedOrder = Number(newOrder);
    setCategories((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        profession: targetProfession,
        service: newName.trim(),
        status: newStatus,
        inUse: 0,
        order: parsedOrder > 0 ? parsedOrder : defaultOrder,
      },
    ]);
    setProfession(targetProfession);
    showToast(`Added "${newName.trim()}" under ${targetProfession}`);
    resetForm();
    setAdding(false);
  };

  const toggleStatus = (id: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Draft' : 'Active' } : c
      )
    );
    showToast('Updated service category status');
  };

  const bumpOrder = (id: string, delta: number) => {
    const target = categories.find((c) => c.id === id);
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, order: Math.max(1, c.order + delta) } : c))
    );
    if (target) {
      const nextOrder = Math.max(1, target.order + delta);
      showToast(`Moved "${target.service}" to position #${nextOrder}`, 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Service Categories
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            The bookable services each profession offers. Hosts pick from their own profession&apos;s list.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="plus" size="xs" />
          <span>New Category</span>
        </button>
      </div>

      <FormModal
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={handleAdd}
        title="New Service Category"
        subtitle="Add a service option that hosts can pick when setting up their page."
        icon="tags"
        submitLabel="Save Category"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Profession *</label>
            <select
              value={newProf}
              onChange={(e) => setNewProf(e.target.value)}
              className={formInputClass}
            >
              {professions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="__custom__">+ Add a new profession...</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Display Order</label>
            <input
              type="number"
              min={1}
              value={newOrder}
              onChange={(e) => setNewOrder(e.target.value)}
              placeholder={`Auto (${categories.filter((x) => x.profession === targetProfession).length + 1})`}
              className={formInputClass}
            />
          </div>
        </div>

        {newProf === '__custom__' && (
          <div>
            <label className={formLabelClass}>New Profession Name *</label>
            <input
              type="text"
              required
              value={customProf}
              onChange={(e) => setCustomProf(e.target.value)}
              placeholder="e.g. Fitness Coach"
              className={formInputClass}
            />
          </div>
        )}

        <div>
          <label className={formLabelClass}>Service Name *</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Executive Pitch Review"
            className={formInputClass}
          />
        </div>

        <div>
          <label className={formLabelClass}>Status</label>
          <div className="grid grid-cols-2 gap-2">
            {(['Active', 'Draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setNewStatus(st)}
                className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                  newStatus === st
                    ? 'bg-[#960d32] text-white border-[#960d32]'
                    : 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]'
                }`}
              >
                {st === 'Active' ? 'Active (Visible to hosts)' : 'Draft (Hidden for now)'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Short Help Note (Optional)</label>
          <textarea
            rows={2}
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Describe what guests get in this service..."
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      {/* 3 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Total Services"
          value={visible.length}
          icon="tags"
          tone="blue"
          trend={profession === 'All' ? 'All types' : profession}
          trendDirection="up"
          trendLabel={profession === 'All' ? 'across all professions' : `under ${profession}`}
          sparkline="wave"
        />
        <KpiStatCard
          label="Active"
          value={visible.filter((v) => v.status === 'Active').length}
          icon="check-circle"
          tone="green"
          trend="Live"
          trendDirection="up"
          trendLabel="available to host onboarding"
          sparkline="climb"
        />
        <KpiStatCard
          label="Professions Covered"
          value={profession === 'All' ? professions.length : 1}
          icon="briefcase"
          tone="brand"
          trend={`${visible.reduce((sum, x) => sum + x.inUse, 0)} linked`}
          trendDirection="up"
          trendLabel="host listings linked"
          sparkline="steady"
        />
      </div>

      {/* Profession Filter */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
          {['All', ...professions].map((prof) => (
            <button
              key={prof}
              type="button"
              onClick={() => setProfession(prof)}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                profession === prof
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {prof === 'All' ? 'All Professions' : prof}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums">
          {visible.length} templates
        </span>
      </div>

      {/* Categories Table */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Service</th>
                <th className="px-5 py-2.5">Profession</th>
                <th className="px-5 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">In use</th>
                <th className="px-5 py-2.5 text-right">Order</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {displayedCategories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                  <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">
                    {cat.service}
                  </td>
                  <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{cat.profession}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(cat.id)}
                      className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                        cat.status === 'Active'
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#d9c4c0]'
                      }`}
                    >
                      {cat.status}
                    </button>
                  </td>
                  <td className="px-5 py-3 font-mono text-right tabular-nums">{cat.inUse}</td>
                  <td className="px-5 py-3 font-mono text-right tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{cat.order}</span>
                      <button
                        type="button"
                        onClick={() => bumpOrder(cat.id, -1)}
                        aria-label="Move order up"
                        className="p-0.5 rounded hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] text-[#6b524f]"
                      >
                        <FiIcon name="arrow-up" size="xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => bumpOrder(cat.id, 1)}
                        aria-label="Move order down"
                        className="p-0.5 rounded hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] text-[#6b524f]"
                      >
                        <FiIcon name="arrow-down" size="xs" />
                      </button>
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(cat.id)}
                      className="text-xs font-medium text-[#960d32] dark:text-[#ff9fb0] hover:underline"
                    >
                      {cat.status === 'Active' ? 'Set Draft' : 'Publish'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={categoryPagination.page}
          pageSize={categoryPagination.pageSize}
          totalItems={categoryPagination.totalItems}
          totalPages={categoryPagination.totalPages}
          onPageChange={categoryPagination.setPage}
          onPageSizeChange={categoryPagination.setPageSize}
          itemLabel="categories"
        />
      </section>
    </div>
  );
}
