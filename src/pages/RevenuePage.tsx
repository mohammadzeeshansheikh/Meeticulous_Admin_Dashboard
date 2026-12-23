import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { DATE_RANGE_METRICS } from '../data/mockData';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const REVENUE_LABELS = {
  '7d': ['12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec'],
  '30d': ['20 Nov', '25 Nov', '30 Nov', '5 Dec', '10 Dec', '14 Dec', '18 Dec'],
  '90d': ['20 Sep', '5 Oct', '20 Oct', '4 Nov', '19 Nov', '4 Dec', '18 Dec'],
  mtd: ['1 Dec', '4 Dec', '7 Dec', '10 Dec', '13 Dec', '16 Dec', '18 Dec'],
};

const REVENUE_SERIES = [
  {
    key: 'gross',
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
  },
  {
    key: 'commission',
    label: 'Commission (9%)',
    color: '#16a34a',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [1980, 2060, 2120, 2190, 2260, 2340, 2413],
      '30d': [1620, 1740, 1890, 2040, 2180, 2300, 2413],
      '90d': [620, 940, 1280, 1610, 1890, 2170, 2413],
      mtd: [1820, 1930, 2050, 2160, 2250, 2340, 2413],
    },
  },
  {
    key: 'platform_fee',
    label: 'Platform Fee',
    color: '#ea580c',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [810, 840, 865, 890, 920, 948, 973],
      '30d': [680, 725, 780, 830, 885, 932, 973],
      '90d': [290, 410, 540, 665, 780, 880, 973],
      mtd: [760, 795, 835, 875, 910, 942, 973],
    },
  },
  {
    key: 'pro_contract',
    label: 'Pro Subscriptions',
    color: '#960d32',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [1016, 1016, 1016, 1016, 1016, 1016, 1016],
      '30d': [508, 508, 762, 762, 1016, 1016, 1016],
      '90d': [0, 254, 508, 508, 762, 1016, 1016],
      mtd: [762, 762, 762, 1016, 1016, 1016, 1016],
    },
  },
];

export function RevenuePage() {
  const navigate = useNavigate();
  const { dateRange, settings, setDrawer, openCardDetail } = useAdmin();
  const rangeStats = DATE_RANGE_METRICS[dateRange];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Revenue
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            All figures from <strong className="text-[#2b0a14] dark:text-white">30 Jun 2026, 00:00 IST</strong> (monetization start). Earlier test payments are excluded.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawer({ type: 'settings' })}
          className="h-9 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          Fee Settings ({settings.takeRatePercent}%)
        </button>
      </div>

      {/* Grouped Revenue Cards — All 10 Legacy Metrics Organized Cleanly */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Core Revenue & Tax */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'Gross Revenue',
              subtitle: `Core Revenue & Tax Split · ${rangeStats.label}`,
              badge: '89% net · 11% tax',
              badgeTone: 'green',
              icon: 'indian-rupee-sign',
              metricValue: rangeStats.grossRevenue,
              metricCaption: `Total Net Revenue: ${rangeStats.platformRevenue}`,
              tone: 'green',
              description:
                'Total revenue collected from booking fees and subscriptions before deducting government GST liability.',
              fields: [
                { label: 'Total Revenue', value: rangeStats.platformRevenue, tone: 'green' },
                { label: 'Platform Fee', value: rangeStats.platformRevenue, tone: 'brand' },
                { label: 'Subscription Revenue', value: '₹0', tone: 'mono' },
                { label: 'Government Tax / GST', value: '₹0.01', tone: 'danger' },
              ],
              actionLabel: 'Open Ledger',
              actionPath: '/money/ledger',
            })
          }
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#7a0a28] dark:text-[#ff9fb0]">
                Gross Revenue
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                Total {rangeStats.platformRevenue}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="indian-rupee-sign" size="xs" />
                </span>
                <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  <AnimatedNumber value={rangeStats.grossRevenue} />
                </span>
              </div>
              <span className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] shrink-0">
                89% net fee · 11% tax
              </span>
            </div>

            {/* Visual Gross = Net + Tax Breakdown Bar */}
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden flex">
              <div className="bar-grow-x h-full bg-[#17603c] dark:bg-[#4ade80]" style={{ width: '89%' }} />
              <div className="bar-grow-x h-full bg-[#b42318]" style={{ width: '11%' }} />
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Total Revenue</div>
              <div className="font-mono font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                {rangeStats.platformRevenue}
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Platform Fee</div>
              <div className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                {rangeStats.platformRevenue}
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Subscription</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹0
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Govt Tax</div>
              <div className="font-mono font-semibold text-[#b42318] dark:text-[#fca5a5] tabular-nums">
                ₹0.01
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Unit Economics & Averages */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'Avg Revenue / Host',
              subtitle: 'Unit Economics & Averages',
              badge: '13 hosts',
              badgeTone: 'neutral',
              icon: 'coins',
              metricValue: '₹0',
              metricCaption: 'Across active creators & guests',
              description:
                'Average platform fee realized per host, guest, booking session, and active billing week since launch.',
              fields: [
                { label: 'Avg / Host', value: '₹0', tone: 'mono' },
                { label: 'Avg / Guest', value: '₹0', tone: 'mono' },
                { label: 'Avg / Booking', value: '₹0', tone: 'mono' },
                { label: 'Avg / Week', value: '₹0', tone: 'mono' },
              ],
              actionLabel: 'Open Hosts',
              actionPath: '/hosts',
            })
          }
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                Avg Revenue / Host
              </span>
              <span className="text-[11px] font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                13 hosts
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="coins" size="xs" />
              </span>
              <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                <AnimatedNumber value="₹0" />
              </span>
            </div>
            <p className="text-[11px] text-[#8c716d] dark:text-[#b39a96] mt-1">
              Unit economics across active creators &amp; guests
            </p>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] grid grid-cols-3 gap-2 text-[11px]">
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Avg / Guest</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹0
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Avg / Booking</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹0
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Avg / Week</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹0
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: LTV & Contracted Value */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'LTV / Registered User',
              subtitle: 'Lifetime & Contracted Value',
              badge: `${settings.takeRatePercent}% take rate`,
              badgeTone: 'brand',
              icon: 'chart-line-up',
              metricValue: '₹0',
              metricCaption: '10 registered users',
              description:
                'Estimated lifetime value per registered guest compared with total GMV and contracted Pro plan subscriptions.',
              fields: [
                { label: 'Total GMV', value: rangeStats.gmv, tone: 'mono' },
                { label: 'Platform Take Rate', value: `${settings.takeRatePercent}%`, tone: 'brand' },
                { label: 'Pro Contract Value', value: '₹1,016.1', tone: 'mono' },
                { label: 'Registered Users', value: 10, tone: 'mono' },
              ],
              actionLabel: 'Fee Settings',
              onAction: () => setDrawer({ type: 'settings' }),
            })
          }
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                LTV / Registered User
              </span>
              <span className="text-[11px] font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                10 users
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="chart-line-up" size="xs" />
              </span>
              <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                <AnimatedNumber value="₹0" />
              </span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] grid grid-cols-3 gap-2 text-[11px]">
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">GMV</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                {rangeStats.gmv}
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Take Rate</div>
              <div className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                {settings.takeRatePercent}%
              </div>
            </div>
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Pro Contract</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹1,016.1
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Actions: Accounting Journal, Refunds & Bookings, Payouts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Accounting Journal',
              subtitle: 'Double-Entry Ledger Summary',
              badge: 'Balanced',
              badgeTone: 'green',
              icon: 'book-open-cover',
              metricValue: rangeStats.gmv,
              metricCaption: 'Total money moved in and out',
              fields: [
                { label: 'Money Held (Pending)', value: rangeStats.gmv, tone: 'mono' },
                { label: 'Credit · Host Payable (92%)', value: '₹0.92', tone: 'mono' },
                { label: `Credit · Platform Fee (${settings.takeRatePercent}%)`, value: rangeStats.platformRevenue, tone: 'brand' },
                { label: 'Credit · GST Payable', value: '₹0.01', tone: 'danger' },
              ],
              actionLabel: 'Open Full Journal',
              actionPath: '/money/journal',
            })
          }
          className="group text-left bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#ffe4ea] dark:bg-[#4a1220] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="book-open-cover" size="sm" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                Accounting Journal
              </div>
              <div className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate">
                View money records
              </div>
            </div>
          </div>
          <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/bookings')}
          className="group text-left bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="rotate-left" size="sm" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                Refunds &amp; Bookings
              </div>
              <div className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate">
                Issue policy or full refunds
              </div>
            </div>
          </div>
          <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform shrink-0" />
        </button>

        <button
          type="button"
          onClick={() =>
            openCardDetail({
              title: 'Payouts Overview',
              subtitle: 'Host Settlements & Disbursement Schedule',
              badge: '0 pending',
              badgeTone: 'green',
              icon: 'indian-rupee-sign',
              metricValue: '₹812.16',
              metricCaption: 'Last settled batch · BATCH-2026-W50',
              tone: 'green',
              fields: [
                { label: 'Pending Requests', value: 0, tone: 'green' },
                { label: 'KYC Hold Amount', value: '₹0.00', tone: 'mono' },
                { label: 'Next Settlement', value: 'Fri, 18 Dec (T+2)', tone: 'mono' },
                { label: 'Settlement Rail', value: 'Razorpay IMPS/NEFT', tone: 'default' },
              ],
              bullets: [
                'Last settled batch: BATCH-2026-W50 · Shubham Datarkar · ₹812.16',
                'All verified host balances are settled on schedule.',
              ],
              actionLabel: 'Open Payouts',
              actionPath: '/money/payouts',
            })
          }
          className="group text-left bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3.5 hover:border-[#960d32]/50 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#dff2e7] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] flex items-center justify-center shrink-0">
              <FiIcon name="indian-rupee-sign" size="sm" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                Payouts
              </div>
              <div className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate">
                Approve &amp; release
              </div>
            </div>
          </div>
          <FiIcon name="arrow-small-right" size="md" className="text-[#6b524f] dark:text-[#b39a96] group-hover:translate-x-0.5 transition-transform shrink-0" />
        </button>
      </div>

      {/* Google Analytics Style Revenue & Comparison Chart */}
      <AnalyticsExplorerChart
        title="Revenue stream comparison"
        subtitle="Compare gross collections, commission, platform fee, and Pro contracts over any date and time"
        labelsByRange={REVENUE_LABELS}
        series={REVENUE_SERIES}
        defaultActiveKeys={['gross', 'commission', 'platform_fee']}
        defaultRange="30d"
        annotations={[
          { index: 3, label: 'Commission tier', note: '9% creator commission applied cleanly across paid bookings.' },
          { index: 7, label: 'Pro renewals', note: 'Recurring Pro plan invoices contributed incremental upside.' },
        ]}
      />
    </div>
  );
}
