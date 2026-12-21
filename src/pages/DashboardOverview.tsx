import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { DATE_RANGE_METRICS } from '../data/mockData';
import { RecentHostsTable } from '../components/dashboard/RecentHostsTable';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const DASHBOARD_LABELS = {
  '7d': ['12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec'],
  '30d': ['20 Nov', '25 Nov', '30 Nov', '5 Dec', '10 Dec', '14 Dec', '18 Dec'],
  '90d': ['20 Sep', '5 Oct', '20 Oct', '4 Nov', '19 Nov', '4 Dec', '18 Dec'],
  mtd: ['1 Dec', '4 Dec', '7 Dec', '10 Dec', '13 Dec', '16 Dec', '18 Dec'],
};

const DASHBOARD_SERIES = [
  {
    key: 'collections',
    label: 'Gross Collections',
    color: '#0284c7',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [41200, 42800, 43900, 45100, 46400, 47600, 48255],
      '30d': [31200, 32900, 35800, 39600, 43800, 46400, 48255],
      '90d': [11400, 18200, 24500, 30400, 36900, 43100, 48255],
      mtd: [36500, 38400, 40900, 43600, 45800, 47200, 48255],
    },
    previous: {
      '7d': [36800, 37900, 38600, 39400, 40100, 40900, 41200],
      '30d': [21400, 23100, 24900, 26800, 28500, 30100, 31200],
      '90d': [6200, 8900, 11400, 14800, 18200, 21900, 25600],
      mtd: [28400, 30100, 31900, 33800, 35100, 36100, 36900],
    },
  },
  {
    key: 'revenue',
    label: 'Net Revenue',
    color: '#ea580c',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [2910, 2990, 3080, 3150, 3240, 3310, 3386],
      '30d': [2480, 2590, 2740, 2910, 3120, 3260, 3386],
      '90d': [920, 1340, 1790, 2240, 2610, 3050, 3386],
      mtd: [2690, 2810, 2940, 3090, 3210, 3310, 3386],
    },
    previous: {
      '7d': [2420, 2490, 2560, 2620, 2710, 2800, 2890],
      '30d': [1820, 1940, 2060, 2190, 2310, 2400, 2480],
      '90d': [480, 720, 960, 1210, 1480, 1760, 2040],
      mtd: [2150, 2260, 2340, 2450, 2540, 2620, 2680],
    },
  },
  {
    key: 'payables',
    label: 'Host Payables',
    color: '#16a34a',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [59800, 60600, 61350, 62200, 62900, 63650, 64326],
      '30d': [54800, 55900, 57100, 58600, 60400, 62500, 64326],
      '90d': [28900, 34200, 39800, 45600, 52100, 58400, 64326],
      mtd: [57600, 58800, 60100, 61400, 62600, 63500, 64326],
    },
    previous: {
      '7d': [54200, 55100, 55900, 56800, 57600, 58400, 59200],
      '30d': [46800, 48100, 49500, 50900, 52200, 53500, 54800],
      '90d': [21400, 25200, 29100, 33600, 38100, 42900, 47600],
      mtd: [51200, 52400, 53600, 54900, 55800, 56700, 57400],
    },
  },
  {
    key: 'bookings',
    label: 'Bookings',
    color: '#960d32',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [14, 18, 16, 22, 24, 21, 27],
      '30d': [32, 38, 44, 51, 56, 62, 68],
      '90d': [85, 112, 134, 158, 189, 214, 248],
      mtd: [24, 29, 34, 38, 42, 46, 51],
    },
  },
];

export function DashboardOverview() {
  const {
    dateRange,
    hosts,
    queueGroups,
    pendingTotal,
    unverifiedHostsCount,
    showAdminGuide,
    dismissAdminGuide,
    setDrawer,
    openCardDetail,
    settings,
  } = useAdmin();

  const totalServicesCount = hosts.reduce((acc, h) => acc + h.servicesCount, 0);
  const formattedToday = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const navigate = useNavigate();
  const rangeStats = DATE_RANGE_METRICS[dateRange];

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const emailQueue = queueGroups.find((g) => g.id === 'emails');
  const notifQueue = queueGroups.find((g) => g.id === 'notifs');
  const kycQueue = queueGroups.find((g) => g.id === 'kyc');

  return (
    <div className="space-y-6">
      {/* Contextual Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Dashboard
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            {settings.platformName || 'Meeticulous'} overview and key numbers · {rangeStats.label}
          </p>
        </div>

        <span className="text-xs font-mono text-[#6b524f] dark:text-[#d9c4c0] tabular-nums whitespace-nowrap">
          {formattedToday}
        </span>
      </div>

      {/* Dismissible Admin Orientation Strip */}
      {showAdminGuide && (
        <div className="rounded-xl bg-[#fdf2f4] dark:bg-[#3d0516]/60 border border-[#f5c2cd] dark:border-[#7a0a28] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#4d3634] dark:text-[#ffe4ea]">
            <span className="font-semibold text-[#960d32] dark:text-[#ff9fb0]">
              Getting started ·
            </span>
            <span>
              Daily priority:{' '}
              <strong className="text-[#2b0a14] dark:text-white">1.</strong> Clear{' '}
              <button
                type="button"
                onClick={() => navigate('/pending-actions')}
                className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0]"
              >
                {pendingTotal} pending items
              </button>{' '}
              · <strong className="text-[#2b0a14] dark:text-white">2.</strong> Verify{' '}
              <button
                type="button"
                onClick={() =>
                  setDrawer({
                    type: 'hosts',
                    title: `Unverified Hosts (${unverifiedHostsCount})`,
                    subtitle: 'KYC Queue',
                  })
                }
                className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0]"
              >
                {unverifiedHostsCount} new hosts
              </button>{' '}
              · <strong className="text-[#2b0a14] dark:text-white">3.</strong> Check{' '}
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="underline font-semibold text-[#2b0a14] dark:text-white"
              >
                {rangeStats.pendingCount} pending bookings
              </button>
              .
            </span>
          </div>
          <button
            type="button"
            onClick={dismissAdminGuide}
            className="text-xs text-[#6b524f] dark:text-[#eb93a6] hover:text-[#2b0a14] dark:hover:text-white transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Row 1: 4 Hero KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Platform Revenue"
          value={rangeStats.platformRevenue}
          icon="indian-rupee-sign"
          tone="green"
          trend={rangeStats.deltaLabel}
          trendDirection="up"
          trendLabel={`Net ${settings.takeRatePercent}% · GMV ${rangeStats.gmv}`}
          sparkline="up"
          infoText="8% booking commission plus host subscriptions, excluding government tax (GST). Pre-launch test data is excluded."
          onClick={() =>
            openCardDetail({
              title: 'Platform Revenue',
              subtitle: `Financial Breakdown · ${rangeStats.label}`,
              badge: rangeStats.deltaLabel,
              badgeTone: 'green',
              icon: 'indian-rupee-sign',
              metricValue: rangeStats.platformRevenue,
              metricCaption: 'Net 8% fee earned after government tax',
              tone: 'green',
              description:
                'Net platform revenue earned from booking commissions and host subscriptions, excluding GST collected on behalf of the government.',
              fields: [
                { label: 'Commission Revenue', value: '₹2,412.98', tone: 'green' },
                { label: 'Booking Fee Revenue', value: '₹972.75', tone: 'brand' },
                { label: 'Subscription Revenue', value: '₹0', tone: 'mono' },
                { label: 'Gross Revenue (incl. Tax)', value: rangeStats.grossRevenue, tone: 'mono' },
                { label: 'GMV (Booking Value)', value: rangeStats.gmv, tone: 'mono' },
                { label: 'Contracted Pro Value', value: '₹1,016.1', tone: 'mono' },
              ],
              chartData: [
                { name: 'Commission (9%)', value: 2412.98, color: '#10b981' },
                { name: 'Platform Fee', value: 972.75, color: '#960d32' },
                { name: 'Pro Contracted', value: 1016.1, color: '#2563eb' },
              ],
              bullets: [
                `Platform take rate (${settings.takeRatePercent}%) is calculated net of government tax.`,
                `Date window: ${rangeStats.label} (pre-launch test data excluded).`,
              ],
              actionLabel: 'Open Revenue Page',
              actionPath: '/revenue',
            })
          }
        />

        <KpiStatCard
          label="Total Bookings"
          value={rangeStats.bookingsCount}
          icon="calendar"
          tone="blue"
          trend={rangeStats.paidPercent}
          trendDirection="up"
          trendLabel={`${rangeStats.paidCount} paid · ${rangeStats.pendingCount} pending`}
          sparkline="wave"
          infoText="Total guest booking sessions across all active hosts inside the selected date window, split by paid vs pending."
          onClick={() =>
            openCardDetail({
              title: 'Total Bookings',
              subtitle: `Booking Volume · ${rangeStats.label}`,
              badge: rangeStats.paidPercent,
              badgeTone: 'brand',
              icon: 'calendar',
              metricValue: rangeStats.bookingsCount,
              metricCaption: `${rangeStats.paidCount} paid · ${rangeStats.pendingCount} pending`,
              description:
                'Total customer booking sessions recorded across all active hosts within the selected date window.',
              fields: [
                { label: 'Paid / Completed', value: rangeStats.paidCount, tone: 'green' },
                { label: 'Pending Payment', value: rangeStats.pendingCount, tone: 'brand' },
                { label: 'Paid Rate', value: rangeStats.paidPercent, tone: 'mono' },
                { label: 'Total GMV', value: rangeStats.gmv, tone: 'mono' },
              ],
              actionLabel: 'Open Bookings Page',
              actionPath: '/bookings',
            })
          }
        />

        <KpiStatCard
          label="Active Hosts"
          value={hosts.length}
          icon="users"
          tone="brand"
          trend="+8"
          trendDirection="up"
          trendLabel={`last 30d · ${unverifiedHostsCount} unverified`}
          sparkline="climb"
          infoText="All registered hosts offering live sessions or products across Starter and Pro plans, including pending KYC verification count."
          onClick={() =>
            openCardDetail({
              title: 'Active Hosts',
              subtitle: 'Creators & Verification Status',
              badge: `${unverifiedHostsCount} unverified`,
              badgeTone: unverifiedHostsCount > 0 ? 'brand' : 'green',
              icon: 'users',
              metricValue: hosts.length,
              metricCaption: '+8 new creators in the last 30 days',
              description:
                'Registered hosts offering live 1:1 sessions, courses, and digital products across Starter and Pro plans.',
              fields: [
                { label: 'Verified Hosts', value: hosts.length - unverifiedHostsCount, tone: 'green' },
                { label: 'Pending KYC', value: unverifiedHostsCount, tone: unverifiedHostsCount > 0 ? 'brand' : 'green' },
                { label: 'Pro Plan Hosts', value: hosts.filter((h) => h.plan === 'PRO').length, tone: 'brand' },
                { label: 'Published Services', value: totalServicesCount, tone: 'mono' },
              ],
              actionLabel: 'Open Hosts Page',
              actionPath: '/hosts',
            })
          }
        />

        <KpiStatCard
          label="Pending Actions"
          value={pendingTotal}
          icon={pendingTotal > 0 ? 'triangle-warning' : 'check-circle'}
          tone={pendingTotal > 0 ? 'danger' : 'green'}
          highlight={pendingTotal > 0}
          trend={pendingTotal > 0 ? 'Needs attention' : 'All clear'}
          trendDirection={pendingTotal > 0 ? 'down' : 'up'}
          trendLabel={`${emailQueue?.resolved ? 0 : emailQueue?.count ?? 0} emails · ${kycQueue?.resolved ? 0 : kycQueue?.count ?? 0} KYC`}
          sparkline={pendingTotal > 0 ? 'dip' : 'steady'}
          infoText="Combined queue of failed email/notification delivery retries and hosts waiting for identity (KYC) approval."
          valueClassName={
            pendingTotal > 0
              ? '!text-[#b42318] dark:!text-[#fecaca]'
              : '!text-[#17603c] dark:!text-[#86efac]'
          }
          onClick={() =>
            openCardDetail({
              title: 'Pending Actions',
              subtitle: 'Operations Queue Summary',
              badge: pendingTotal > 0 ? 'Needs attention' : 'All clear',
              badgeTone: pendingTotal > 0 ? 'danger' : 'green',
              icon: pendingTotal > 0 ? 'triangle-warning' : 'check-circle',
              metricValue: pendingTotal,
              metricCaption: 'Delivery retries & KYC verifications',
              tone: pendingTotal > 0 ? 'danger' : 'green',
              description:
                'Consolidated queue of failed email/notification deliveries and hosts awaiting identity verification.',
              fields: [
                { label: 'Failed Emails', value: emailQueue?.resolved ? 0 : emailQueue?.count ?? 0, tone: 'danger' },
                { label: 'Failed Notifications', value: notifQueue?.resolved ? 0 : notifQueue?.count ?? 0, tone: 'brand' },
                { label: 'Pending KYC Reviews', value: kycQueue?.resolved ? 0 : kycQueue?.count ?? 0, tone: 'brand' },
                { label: 'Clear Queues', value: 'Payouts, Disputes', tone: 'green' },
              ],
              actionLabel: 'Review Pending Actions',
              actionPath: '/pending-actions',
            })
          }
        />
      </div>

      {/* Google Analytics Multi-Series Explorer Chart */}
      <AnalyticsExplorerChart
        title="Collections, revenue & booking analytics"
        subtitle="Compare metrics over any date and time window, switch to Pie share, or calculate field differences below."
        labelsByRange={DASHBOARD_LABELS}
        series={DASHBOARD_SERIES}
        defaultActiveKeys={['collections', 'payables', 'revenue']}
        defaultRange="30d"
        annotations={[
          { index: 2, label: 'Pro upgrade', note: 'New Pro host subscriptions raised net take-rate.' },
          { index: 5, label: 'Settlement batch', note: 'Weekly host payable batch processed cleanly.' },
          { index: 8, label: 'Peak bookings', note: 'Highest daily checkout volume recorded in window.' },
        ]}
      />

      {/* Secondary Stats Buttons — Separated with spacing between each button */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 text-xs">
        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Total Users',
              subtitle: 'Registered Guest Accounts',
              badge: '10 active',
              badgeTone: 'green',
              icon: 'user',
              metricValue: 10,
              metricCaption: 'All-time registered guests',
              tone: 'green',
              fields: [
                { label: 'Completed Bookings', value: 8, tone: 'green' },
                { label: 'Open Disputes', value: 0, tone: 'green' },
              ],
              bullets: [
                '10 guests registered on Meeticulous',
                '8 completed bookings across guest accounts',
                '0 disputes raised to date',
              ],
              actionLabel: 'View Bookings',
              actionPath: '/bookings',
            })
          }
          className="p-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] text-left bg-[#e3f4ea]/70 dark:bg-[#173624]/60 hover:bg-[#e3f4ea] dark:hover:bg-[#173624] hover:border-[#1f7a4d]/40 transition-colors flex items-center justify-between"
        >
          <span className="font-medium text-[#17603c] dark:text-[#86efac] inline-flex items-center gap-2">
            <FiIcon name="user" size="sm" className="text-[#17603c] dark:text-[#86efac]" />
            <span>Total Users</span>
          </span>
          <span className="font-mono font-bold text-[#2b0a14] dark:text-white tabular-nums">
            10 →
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Active Services',
              subtitle: 'Published Provider Offerings',
              badge: `${totalServicesCount} live`,
              badgeTone: 'brand',
              icon: 'layers',
              metricValue: totalServicesCount,
              metricCaption: `Across ${hosts.length} registered hosts`,
              fields: [
                { label: 'Total Hosts', value: hosts.length, tone: 'mono' },
                { label: 'Categories', value: '5 active', tone: 'brand' },
              ],
              bullets: [
                `${totalServicesCount} active listings across ${hosts.length} hosts`,
                'Categories: 1:1 Sessions, Courses, Digital Products, Memberships, Offers',
              ],
              actionLabel: 'View Services',
              actionPath: '/operations/services',
            })
          }
          className="p-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] text-left bg-[#fdf2f4] dark:bg-[#2a0c15] hover:bg-[#fbe3e8] dark:hover:bg-[#3d0516] hover:border-[#960d32]/40 transition-colors flex items-center justify-between"
        >
          <span className="font-medium text-[#7a0a28] dark:text-[#ff9fb0] inline-flex items-center gap-2">
            <FiIcon name="layers" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Active Services</span>
          </span>
          <span className="font-mono font-bold text-[#2b0a14] dark:text-white tabular-nums">
            {totalServicesCount} →
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Host Activation',
              subtitle: 'Onboarding → First Paid Booking',
              badge: '7.7% rate',
              badgeTone: 'brand',
              icon: 'chart-line-up',
              metricValue: '7.7%',
              metricCaption: `1 of ${hosts.length} hosts activated`,
              description:
                'Measures the percentage of registered hosts who have received at least one paid customer booking.',
              fields: [
                { label: 'Activated Hosts', value: `1 of ${hosts.length}`, tone: 'brand' },
                { label: 'Avg Time to 1st Booking', value: '~42.5d', tone: 'mono' },
                { label: 'Last 30d Activated', value: '+1 host', tone: 'green' },
              ],
              actionLabel: 'Open Host Activation',
              actionPath: '/activation',
            })
          }
          className="p-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] text-left bg-white dark:bg-[#240b13] hover:bg-[#fbf5f3] dark:hover:bg-[#34121d] hover:border-[#960d32]/40 transition-colors flex items-center justify-between"
        >
          <span className="font-medium text-[#4d3634] dark:text-[#d9c4c0] inline-flex items-center gap-2">
            <FiIcon name="chart-line-up" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Host Activation</span>
          </span>
          <span className="font-mono font-bold text-[#2b0a14] dark:text-white tabular-nums">
            7.7% →
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Disputes & Risk',
              subtitle: 'Platform Escalations & Cancellations',
              badge: 'Clear',
              badgeTone: 'green',
              icon: 'shield-check',
              metricValue: 0,
              metricCaption: '0 open disputes · 0% cancel rate',
              tone: 'green',
              description:
                'No payment disputes, chargebacks, or host escalation holds are currently active.',
              fields: [
                { label: 'Open Disputes', value: 0, tone: 'green' },
                { label: 'Cancel Rate', value: '0%', tone: 'green' },
                { label: 'KYC Hold Amount', value: '₹0.00', tone: 'mono' },
              ],
              actionLabel: 'Open Disputes Queue',
              actionPath: '/support/disputes',
            })
          }
          className="p-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] text-left bg-white dark:bg-[#240b13] hover:bg-[#fbf5f3] dark:hover:bg-[#34121d] hover:border-[#960d32]/40 transition-colors flex items-center justify-between"
        >
          <span className="font-medium text-[#4d3634] dark:text-[#d9c4c0] inline-flex items-center gap-2">
            <FiIcon name="shield-check" size="sm" className="text-[#17603c] dark:text-[#86efac]" />
            <span>Disputes</span>
          </span>
          <span className="font-mono font-bold text-[#17603c] dark:text-[#86efac] tabular-nums">
            0 open →
          </span>
        </button>
      </div>

      {/* Row 2: Recent Hosts Table */}
      <RecentHostsTable limit={5} />

      {/* Row 4: Quick Operations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/bookings')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/bookings');
            }
          }}
          className="group text-left bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 sm:px-5 sm:py-4 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3 sm:gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#4a1220] text-[#e11d48] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="calendar-check" size="md" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#2b0a14] dark:text-white truncate">
                Manage Bookings
              </div>
              <div className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 truncate">
                View, update status, resolve disputes
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <DetailsTrigger
              onClick={() =>
                openCardDetail({
                  title: 'Manage Bookings',
                  subtitle: 'Quick Operation',
                  icon: 'calendar-check',
                  metricValue: rangeStats.bookingsCount,
                  metricCaption: `${rangeStats.paidCount} paid · ${rangeStats.pendingCount} pending`,
                  description:
                    'View, filter, update booking statuses, send payment reminders, and handle disputes across all hosts.',
                  fields: [
                    { label: 'Paid / Completed', value: rangeStats.paidCount, tone: 'green' },
                    { label: 'Pending Payment', value: rangeStats.pendingCount, tone: 'brand' },
                    { label: 'Open Disputes', value: 0, tone: 'green' },
                  ],
                  actionLabel: 'Go to Bookings',
                  actionPath: '/bookings',
                })
              }
            />
            <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/revenue')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/revenue');
            }
          }}
          className="group text-left bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 sm:px-5 sm:py-4 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3 sm:gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#dff2e7] dark:bg-[#173624] text-[#1f7a4d] dark:text-[#86efac] flex items-center justify-center shrink-0">
              <FiIcon name="wallet" size="md" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#2b0a14] dark:text-white truncate">
                Revenue &amp; Ledger
              </div>
              <div className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 truncate">
                See fees, earnings trends, and payouts
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <DetailsTrigger
              onClick={() =>
                openCardDetail({
                  title: 'Revenue & Ledger',
                  subtitle: 'Quick Operation',
                  icon: 'wallet',
                  metricValue: rangeStats.platformRevenue,
                  metricCaption: `GMV ${rangeStats.gmv}`,
                  tone: 'green',
                  description:
                    'See platform fees, earnings trends, tax totals, and payout records.',
                  fields: [
                    { label: 'Gross Revenue', value: rangeStats.grossRevenue, tone: 'mono' },
                    { label: 'Platform Fee', value: rangeStats.platformRevenue, tone: 'green' },
                    { label: 'Total GMV', value: rangeStats.gmv, tone: 'mono' },
                  ],
                  actionLabel: 'Go to Revenue',
                  actionPath: '/revenue',
                })
              }
            />
            <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/pending-actions')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/pending-actions');
            }
          }}
          className="group text-left bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 sm:px-5 sm:py-4 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3 sm:gap-4 cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="clock" size="md" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#2b0a14] dark:text-white truncate">
                Pending Actions
              </div>
              <div className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 truncate">
                Retry failed notifications and review KYC
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <DetailsTrigger
              onClick={() =>
                openCardDetail({
                  title: 'Pending Actions',
                  subtitle: 'Quick Operation',
                  badge: pendingTotal > 0 ? `${pendingTotal} waiting` : 'All clear',
                  badgeTone: pendingTotal > 0 ? 'danger' : 'green',
                  icon: 'clock',
                  metricValue: pendingTotal,
                  metricCaption: 'Open items across action queues',
                  tone: pendingTotal > 0 ? 'danger' : 'green',
                  description:
                    'Retry failed emails and notifications, and review pending host KYC verifications from one place.',
                  fields: [
                    { label: 'Emails', value: emailQueue?.resolved ? 0 : emailQueue?.count ?? 0, tone: 'danger' },
                    { label: 'Notifications', value: notifQueue?.resolved ? 0 : notifQueue?.count ?? 0, tone: 'brand' },
                    { label: 'KYC Reviews', value: kycQueue?.resolved ? 0 : kycQueue?.count ?? 0, tone: 'brand' },
                  ],
                  actionLabel: 'Open Queue',
                  actionPath: '/pending-actions',
                })
              }
            />
            <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}
