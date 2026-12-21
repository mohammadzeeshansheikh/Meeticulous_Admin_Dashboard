import { useMemo, useState } from 'react';
import { DonutPieChart } from '../../components/ui/pie-chart';
import { GroupedBarChart } from '../../components/ui/bar-chart';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const HOSTS_TREND_SERIES = [
  {
    key: 'total_hosts',
    label: 'Total Hosts',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [11, 11, 12, 12, 13, 13, 13],
      '30d': [5, 7, 8, 9, 10, 11, 12, 13],
      '90d': [2, 4, 5, 7, 8, 10, 12, 13],
      mtd: [9, 10, 10, 11, 12, 12, 13],
    },
  },
  {
    key: 'verified',
    label: 'Verified Hosts',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [3, 3, 4, 4, 4, 5, 5],
      '30d': [1, 2, 2, 3, 3, 4, 4, 5],
      '90d': [1, 1, 2, 2, 3, 4, 4, 5],
      mtd: [2, 3, 3, 4, 4, 4, 5],
    },
  },
  {
    key: 'unverified',
    label: 'Pending KYC',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [8, 8, 8, 8, 9, 8, 8],
      '30d': [4, 5, 6, 6, 7, 7, 8, 8],
      '90d': [1, 3, 3, 5, 5, 6, 8, 8],
      mtd: [7, 7, 7, 7, 8, 8, 8],
    },
  },
];

type EarningsWindow = 'All' | '12m' | '6m' | '3m' | 'Last week';

const EARNINGS_BY_WINDOW: Record<
  EarningsWindow,
  { total: string; proContracted: number; proCollected: number }
> = {
  All: { total: '₹1,016.1', proContracted: 1016.1, proCollected: 0 },
  '12m': { total: '₹1,016.1', proContracted: 1016.1, proCollected: 0 },
  '6m': { total: '₹1,016.1', proContracted: 1016.1, proCollected: 0 },
  '3m': { total: '₹508.0', proContracted: 508, proCollected: 0 },
  'Last week': { total: '₹0', proContracted: 0, proCollected: 0 },
};

export function HostsPage() {
  const {
    hosts,
    unverifiedHostsCount,
    verifyHost,
    setDrawer,
    openCardDetail,
    inspectHost,
    showToast,
  } = useAdmin();

  const [filter, setFilter] = useState<'all' | 'unverified' | 'verified' | 'PRO' | 'Starter'>('all');
  const [search, setSearch] = useState('');
  const [hoveredPlan, setHoveredPlan] = useState<'Starter' | 'PRO' | 'Founding' | null>(null);
  const [earningsWindow, setEarningsWindow] = useState<EarningsWindow>('All');

  const proCount = hosts.filter((h) => h.plan === 'PRO').length;
  const starterCount = hosts.length - proCount;
  const starterPct = hosts.length > 0 ? Math.round((starterCount / hosts.length) * 100) : 0;
  const proPct = hosts.length > 0 ? 100 - starterPct : 0;

  const planChartData = [
    { name: 'Starter', value: starterCount, color: '#d9c4c0' },
    { name: 'Pro', value: proCount, color: '#960d32' },
  ];

  const activePlanSummary =
    hoveredPlan === 'Starter'
      ? { label: 'Starter', count: starterCount, pct: starterPct }
      : hoveredPlan === 'PRO'
      ? { label: 'Pro', count: proCount, pct: proPct }
      : hoveredPlan === 'Founding'
      ? { label: 'Founding', count: 0, pct: 0 }
      : null;

  const earnings = EARNINGS_BY_WINDOW[earningsWindow];
  const earningsBarData = [
    {
      name: 'Pro',
      Contracted: earnings.proContracted,
      Collected: earnings.proCollected,
    },
    {
      name: 'Pro (Founding)',
      Contracted: 0,
      Collected: 0,
    },
  ];

  const filteredHosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hosts.filter((h) => {
      if (filter === 'unverified' && h.verified) return false;
      if (filter === 'verified' && !h.verified) return false;
      if (filter === 'PRO' && h.plan !== 'PRO') return false;
      if (filter === 'Starter' && h.plan !== 'Starter') return false;
      if (
        q &&
        !h.name.toLowerCase().includes(q) &&
        !h.handle.toLowerCase().includes(q) &&
        !h.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [hosts, filter, search]);

  const pagination = usePagination(filteredHosts, 5, `${filter}|${search}`);
  const displayedHosts = pagination.pageItems;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Hosts
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Host counts are all-time. Business & revenue figures are since 30 Jun 2026 IST (pre-launch test data excluded).
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Hosts"
          value={hosts.length}
          icon="users"
          tone="blue"
          trend={`${unverifiedHostsCount} unverified`}
          trendDirection={unverifiedHostsCount > 0 ? 'neutral' : 'up'}
          trendLabel={`· ${proCount} Pro`}
          sparkline="wave"
          onClick={() =>
            openCardDetail({
              title: 'Total Hosts',
              subtitle: 'Host Composition & Verification',
              badge: `${unverifiedHostsCount} unverified`,
              badgeTone: unverifiedHostsCount > 0 ? 'brand' : 'green',
              icon: 'users',
              metricValue: hosts.length,
              metricCaption: 'All-time registered creators',
              description:
                'Registered creators across Starter and Pro plans. Business and revenue figures count since 30 Jun 2026 IST.',
              fields: [
                { label: 'Free / Starter Hosts', value: starterCount, tone: 'mono' },
                { label: 'Pro Plan Hosts', value: proCount, tone: 'brand' },
                { label: 'Verified Hosts', value: hosts.length - unverifiedHostsCount, tone: 'green' },
                { label: 'Pending Verification', value: unverifiedHostsCount, tone: 'brand' },
              ],
              actionLabel: 'Filter Unverified',
              onAction: () => setFilter('unverified'),
            })
          }
        />

        <KpiStatCard
          label="New Hosts (30d)"
          value={8}
          icon="user-add"
          tone="brand"
          trend="4 active"
          trendDirection="up"
          trendLabel="· 9 zero-booking"
          sparkline="climb"
          onClick={() =>
            openCardDetail({
              title: 'New Hosts (30d)',
              subtitle: 'Growth & Creator Activation',
              badge: '4 active (30d)',
              badgeTone: 'green',
              icon: 'user-add',
              metricValue: 8,
              metricCaption: 'Joined in the last 30 days',
              description:
                'Tracks newly onboarded creators, active host engagement, zero-booking creators, and average revenue per host.',
              fields: [
                { label: 'Active Hosts (30d)', value: 4, tone: 'green' },
                { label: 'Zero-Booking Hosts', value: 9, tone: 'danger' },
                { label: 'Avg Revenue / Host', value: '₹0.006', tone: 'mono' },
              ],
            })
          }
        />

        <KpiStatCard
          label="Completed Bookings"
          value={8}
          icon="calendar-check"
          tone="green"
          trend="0% cancel"
          trendDirection="up"
          trendLabel="· Rev ₹0.96"
          sparkline="up"
          onClick={() =>
            openCardDetail({
              title: 'Completed Bookings',
              subtitle: 'Booking Activity & Reliability',
              badge: '0% cancel rate',
              badgeTone: 'green',
              icon: 'calendar-check',
              metricValue: 8,
              metricCaption: 'Total delivered sessions',
              tone: 'green',
              description:
                'Completed non-test bookings delivered by hosts, along with cancellation and no-show reliability indicators.',
              fields: [
                { label: 'Total Booking Revenue', value: '₹0.96', tone: 'green' },
                { label: 'Upcoming Sessions', value: 0, tone: 'mono' },
                { label: 'Cancel Rate', value: '0%', tone: 'green' },
                { label: 'No-show Rate', value: '0%', tone: 'green' },
              ],
            })
          }
        />

        <KpiStatCard
          label="Platform Revenue"
          value="₹0.08"
          icon="indian-rupee-sign"
          tone="amber"
          trend="GMV ₹0.96"
          trendDirection="up"
          trendLabel="· Sub ₹0"
          sparkline="steady"
          onClick={() =>
            openCardDetail({
              title: 'Platform Revenue',
              subtitle: 'Booking Fee & Subscription Split',
              badge: 'GMV ₹0.96',
              badgeTone: 'neutral',
              icon: 'indian-rupee-sign',
              metricValue: '₹0.08',
              metricCaption: 'Net platform fee earned',
              tone: 'green',
              description:
                'Breakdown of platform earnings from host bookings and recurring host plan subscriptions.',
              fields: [
                { label: 'Gross Merchandise Value', value: '₹0.96', tone: 'mono' },
                { label: 'Booking Fee Revenue', value: '₹0.08', tone: 'brand' },
                { label: 'Subscription Revenue', value: '₹0', tone: 'mono' },
              ],
            })
          }
        />
      </div>

      {/* Row 2: Plan Share & Earnings by Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Plan Share (5 cols) */}
        <section className="lg:col-span-5 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
              <FiIcon name="chart-pie" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>Plan Share</span>
            </h2>
            <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
              Hosts by subscription plan
            </p>

            <div className="mt-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 xl:gap-6">
              {/* 21st.dev Recharts Donut Chart */}
              <div className="w-48 shrink-0">
                <DonutPieChart
                  data={planChartData}
                  height={196}
                  innerRadius={56}
                  outerRadius="88%"
                  paddingAngle={3}
                  cornerRadius={6}
                  showLegend={false}
                  activeName={
                    hoveredPlan === 'Starter'
                      ? 'Starter'
                      : hoveredPlan === 'PRO'
                      ? 'Pro'
                      : filter === 'Starter'
                      ? 'Starter'
                      : filter === 'PRO'
                      ? 'Pro'
                      : null
                  }
                  onActiveChange={(name) =>
                    setHoveredPlan(name === 'Starter' ? 'Starter' : name === 'Pro' ? 'PRO' : null)
                  }
                  onSliceClick={(item) =>
                    setFilter((prev) =>
                      item.name === 'Starter'
                        ? prev === 'Starter'
                          ? 'all'
                          : 'Starter'
                        : prev === 'PRO'
                        ? 'all'
                        : 'PRO'
                    )
                  }
                  valueFormatter={(val, name) => {
                    const pct = name === 'Starter' ? starterPct : proPct;
                    return `${val} hosts (${pct}%)`;
                  }}
                  centerContent={
                    activePlanSummary ? (
                      <>
                        <span className="text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                          {activePlanSummary.label}
                        </span>
                        <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums leading-tight mt-0.5">
                          <AnimatedNumber value={`${activePlanSummary.pct}%`} duration={600} />
                        </span>
                        <span className="font-mono text-[11px] text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                          {activePlanSummary.count}{' '}
                          {activePlanSummary.count === 1 ? 'host' : 'hosts'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums leading-tight">
                          <AnimatedNumber value={hosts.length} />
                        </span>
                        <span className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-0.5">
                          total hosts
                        </span>
                      </>
                    )
                  }
                />
              </div>

              {/* Plan Breakdown Legend */}
              <div className="flex-1 w-full space-y-2 text-xs">
                <button
                  type="button"
                  onMouseEnter={() => setHoveredPlan('Starter')}
                  onMouseLeave={() => setHoveredPlan(null)}
                  onClick={() => setFilter((prev) => (prev === 'Starter' ? 'all' : 'Starter'))}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                    filter === 'Starter'
                      ? 'bg-[#ffe4ea] dark:bg-[#5c0820] border-[#e0506f] ring-1 ring-[#e0506f]'
                      : hoveredPlan === 'Starter'
                      ? 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#b39a96] dark:border-[#6b524f]'
                      : 'border-transparent hover:bg-[#fbf5f3] dark:hover:bg-[#1b070d]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#2b0a14] dark:text-white font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d9c4c0] dark:bg-[#4d202b] border border-[#b39a96]" />
                    Starter
                  </span>
                  <span className="font-mono tabular-nums text-[#2b0a14] dark:text-white font-semibold">
                    {starterCount}{' '}
                    <span className="text-[#8c716d] font-normal ml-1">{starterPct}%</span>
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setHoveredPlan('PRO')}
                  onMouseLeave={() => setHoveredPlan(null)}
                  onClick={() => setFilter((prev) => (prev === 'PRO' ? 'all' : 'PRO'))}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                    filter === 'PRO'
                      ? 'bg-[#ffe4ea] dark:bg-[#5c0820] border-[#e0506f] ring-1 ring-[#e0506f]'
                      : hoveredPlan === 'PRO'
                      ? 'bg-[#fdf2f4] dark:bg-[#3d0516] border-[#960d32]/40'
                      : 'border-transparent hover:bg-[#fbf5f3] dark:hover:bg-[#1b070d]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#2b0a14] dark:text-white font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#960d32]" />
                    Pro
                  </span>
                  <span className="font-mono tabular-nums text-[#2b0a14] dark:text-white font-semibold">
                    {proCount}{' '}
                    <span className="text-[#8c716d] font-normal ml-1">{proPct}%</span>
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setHoveredPlan('Founding')}
                  onMouseLeave={() => setHoveredPlan(null)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                    hoveredPlan === 'Founding'
                      ? 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b]'
                      : 'border-transparent text-[#6b524f] dark:text-[#b39a96] hover:bg-[#fbf5f3] dark:hover:bg-[#1b070d]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d65a79]" />
                    Pro (Founding)
                  </span>
                  <span className="font-mono tabular-nums">
                    0 <span className="text-[#8c716d] ml-1">0%</span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] text-xs text-[#6b524f] dark:text-[#d9c4c0]">
            Largest group:{' '}
            <strong className="text-[#2b0a14] dark:text-white">Starter</strong> —{' '}
            <span className="font-mono tabular-nums">
              {starterCount} hosts ({starterPct}%)
            </span>
            .
          </div>
        </section>

        {/* Earnings by Plan (7 cols) */}
        <section className="lg:col-span-7 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
                  <FiIcon name="chart-histogram" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
                  <span>Earnings by Plan</span>
                </h2>
                <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
                  Contracted plan value vs cash actually collected
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Earnings timeframe"
                className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-[11px] font-medium"
              >
                {(['All', '12m', '6m', '3m', 'Last week'] as const).map((win) => (
                  <button
                    key={win}
                    type="button"
                    role="tab"
                    aria-selected={earningsWindow === win}
                    onClick={() => setEarningsWindow(win)}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      earningsWindow === win
                        ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                        : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                    }`}
                  >
                    {win}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                <AnimatedNumber value={earnings.total} />
              </div>
              <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                Contracted subscription value (current plan holders)
              </div>
            </div>

            {/* 21st.dev Recharts Grouped Bar Chart */}
            <div className="mt-4">
              <GroupedBarChart
                data={earningsBarData}
                height={184}
                barSize={28}
                series={[
                  { dataKey: 'Contracted', name: 'Contracted (plan × holders)', color: '#960d32' },
                  { dataKey: 'Collected', name: 'Collected (paid to us)', color: '#d65a79' },
                ]}
                tickFormatter={(val) => `₹${val}`}
                valueFormatter={(val) => `₹${val}`}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Host Growth & Verification Trend */}
      <AnalyticsExplorerChart
        title="Host Growth & Verification Trend"
        subtitle="Track registered creators, verified hosts, and KYC queue across any date and time"
        series={HOSTS_TREND_SERIES}
        defaultActiveKeys={['total_hosts', 'verified', 'unverified']}
        defaultRange="30d"
        annotations={[
          { index: 3, label: 'Webinar cohort', note: 'New creator signups entered KYC onboarding queue.' },
        ]}
      />

      {/* Row 3: Active Hosts Directory */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              Active Hosts
            </h2>
            <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
              Showing {displayedHosts.length} of {filteredHosts.length} registered hosts
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full xl:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search host name, handle, or email..."
              aria-label="Search hosts"
              className="h-9 sm:h-8 w-full sm:w-56 px-3 text-xs rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
            />

            <div
              role="tablist"
              aria-label="Filter hosts"
              className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
            >
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'unverified', label: `Unverified (${unverifiedHostsCount})` },
                  { key: 'verified', label: 'Verified' },
                  { key: 'Starter', label: 'Starter' },
                  { key: 'PRO', label: 'PRO' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.key}
                  onClick={() => {
                    if (filter !== tab.key) {
                      setFilter(tab.key);
                      showToast(`Filtered hosts: ${tab.label}`, 'info');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.key
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Host Cards (< md) */}
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {filteredHosts.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#8c716d]">
              No hosts match your current filters.{' '}
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSearch('');
                  showToast('Host filters reset', 'info');
                }}
                className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0] ml-1"
              >
                Reset filters
              </button>
            </div>
          ) : (
            displayedHosts.map((host) => (
              <div
                key={host.id}
                role="button"
                tabIndex={0}
                onClick={() => inspectHost(host.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    inspectHost(host.id);
                  }
                }}
                className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0 uppercase">
                    {host.name.charAt(0)}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-semibold text-xs text-[#2b0a14] dark:text-white truncate">
                      {host.name}
                    </div>
                    <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                      {host.handle} · {host.servicesCount} srv · {host.bookingsCount} bkg
                    </div>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          host.plan === 'PRO'
                            ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                            : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                        }`}
                      >
                        {host.plan}
                      </span>
                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                          host.verified
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#7a0a28] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {host.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {host.verified ? (
                    <span className="text-xs text-[#960d32] dark:text-[#ff9fb0] font-medium">
                      View →
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        verifyHost(host.id);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-medium transition-colors"
                    >
                      Verify
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Hosts Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Host</th>
                <th className="px-5 py-2.5">Plan</th>
                <th className="px-5 py-2.5">Services</th>
                <th className="px-5 py-2.5">Bookings</th>
                <th className="px-5 py-2.5">Joined</th>
                <th className="px-5 py-2.5">KYC Status</th>
                <th className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {filteredHosts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#8c716d]">
                    No hosts match your current filters.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setFilter('all');
                        setSearch('');
                        showToast('Host filters reset', 'info');
                      }}
                      className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0] ml-1"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                displayedHosts.map((host) => (
                  <tr
                    key={host.id}
                    tabIndex={0}
                    onClick={() => inspectHost(host.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inspectHost(host.id);
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0 uppercase">
                          {host.name.charAt(0)}
                        </span>
                        <div>
                          <div className="font-semibold text-[#2b0a14] dark:text-white">
                            {host.name}
                          </div>
                          <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                            {host.handle} · {host.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-medium">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          host.plan === 'PRO'
                            ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                            : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                        }`}
                      >
                        {host.plan}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {host.servicesCount}
                    </td>
                    <td className="px-5 py-3 font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {host.bookingsCount}
                    </td>
                    <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums whitespace-nowrap">
                      {host.joinedDate}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap ${
                          host.verified
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#7a0a28] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {host.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {host.verified ? (
                        <span className="text-[#960d32] dark:text-[#ff9fb0] font-medium">
                          View →
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            verifyHost(host.id);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-medium transition-colors"
                        >
                          Verify KYC
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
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
          itemLabel="hosts"
        />
      </section>
    </div>
  );
}
