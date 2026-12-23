import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const LIQUIDITY_LABELS = {
  '7d': ['12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec'],
  '30d': ['20 Nov', '27 Nov', '4 Dec', '11 Dec', '18 Dec'],
  '90d': ['20 Sep', '10 Oct', '30 Oct', '20 Nov', '18 Dec'],
  mtd: ['1 Dec', '5 Dec', '9 Dec', '14 Dec', '18 Dec'],
};

const LIQUIDITY_SERIES = [
  {
    key: 'payables',
    label: 'Host payables',
    color: '#16a34a',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    deltaLabel: '↑ 17.4%',
    deltaPositive: true,
    values: {
      '7d': [61200, 61900, 62400, 62900, 63400, 63850, 64326],
      '30d': [54800, 55800, 57900, 61100, 64326],
      '90d': [32400, 39800, 47200, 54800, 64326],
      mtd: [57100, 59000, 60800, 62700, 64326],
    },
  },
  {
    key: 'collections',
    label: 'Gross collections',
    color: '#0284c7',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    deltaLabel: '↑ 54.7%',
    deltaPositive: true,
    values: {
      '7d': [44200, 45100, 45800, 46400, 47100, 47750, 48255],
      '30d': [31200, 33600, 38900, 45200, 48255],
      '90d': [12400, 19600, 26800, 35400, 48255],
      mtd: [36800, 39900, 43100, 46200, 48255],
    },
  },
  {
    key: 'net_revenue',
    label: 'Net revenue',
    color: '#ea580c',
    unit: 'currency' as const,
    aggregateMode: 'latest' as const,
    deltaLabel: '↑ 36.5%',
    deltaPositive: true,
    values: {
      '7d': [3040, 3110, 3160, 3210, 3270, 3330, 3386],
      '30d': [2480, 2610, 2890, 3190, 3386],
      '90d': [980, 1480, 2020, 2680, 3386],
      mtd: [2740, 2910, 3080, 3240, 3386],
    },
  },
];

export function FinanceDashboardPage() {
  const navigate = useNavigate();
  const { openCardDetail } = useAdmin();

  const liquidityCards = [
    {
      title: 'Gross Collections',
      value: '₹48,255.00',
      note: 'All customer + host payments received',
      tone: 'neutral' as const,
      icon: 'coins',
    },
    {
      title: 'Net Revenue',
      value: '₹3,385.73',
      note: 'Fee + commission + subscription − platform charges',
      tone: 'green' as const,
      icon: 'indian-rupee-sign',
    },
    {
      title: 'Available Business Cash',
      value: '-₹64,326.23',
      note: 'Bank − host payables − GST liability',
      tone: 'danger' as const,
      icon: 'wallet',
    },
    {
      title: 'Host Payables',
      value: '₹64,326.18',
      note: 'Owed to hosts, pending settlement',
      tone: 'neutral' as const,
      icon: 'credit-card',
    },
  ];

  const revenueTaxCards = [
    { title: 'Platform Fee Revenue', value: '₹972.75', note: 'Booking fee ex-GST (₹8.47 on each ₹110)' },
    { title: 'Commission Revenue', value: '₹2,412.98', note: 'Free-plan commission (9%)' },
    { title: 'Subscription Revenue', value: '₹0.00', note: 'Host plan fees (excl. GST)' },
    { title: 'GST Liability', value: '₹0.05', note: 'Collected for government, never revenue' },
  ];

  const clearingGatewayCards = [
    { title: 'Razorpay Receivable', value: '₹67,709.60', note: 'Collected by Razorpay, not yet in bank' },
    { title: 'Bank', value: '₹0.00', note: 'Per ledger (bank transfers recorded)' },
    { title: 'Razorpay Charges (Orders)', value: '₹0.02', note: 'Host-borne gateway fees' },
    { title: 'Razorpay Charges (Subs)', value: '₹0.00', note: 'Platform-borne gateway fees' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Finance
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Balanced money records. Taxes and host earnings are kept separate from platform income.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/money/payouts')}
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32] inline-flex items-center gap-1.5"
          >
            <FiIcon name="wallet" size="xs" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Payouts</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/money/ledger')}
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32] inline-flex items-center gap-1.5"
          >
            <FiIcon name="book-open-cover" size="xs" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Ledger</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/money/journal')}
            className="h-9 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FiIcon name="document" size="xs" />
            <span>Journal (94)</span>
          </button>
        </div>
      </div>

      {/* Section 1: Cash & Liquidity Summary */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Cash &amp; Liquidity Position
          </h2>
          <span className="text-[11px] font-mono text-[#8c716d]">7.0% Net Margin on Collections</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {liquidityCards.map((c, idx) => (
            <KpiStatCard
              key={c.title}
              label={c.title}
              value={c.value}
              icon={c.icon}
              tone={
                c.tone === 'green'
                  ? 'green'
                  : c.tone === 'danger'
                  ? 'danger'
                  : idx === 0
                  ? 'blue'
                  : 'brand'
              }
              trend={
                c.tone === 'green'
                  ? 'Positive'
                  : c.tone === 'danger'
                  ? 'Liability'
                  : 'Ledger'
              }
              trendDirection={c.tone === 'danger' ? 'down' : 'up'}
              trendLabel={c.note}
              sparkline={(['up', 'wave', 'climb', 'steady'] as const)[idx % 4]}
              infoText={`${c.note} Balance: ${c.value} (${
                c.title === 'Net Revenue' ? 'Platform Income' : 'Balance Sheet'
              }).`}
              onClick={() =>
                openCardDetail({
                  title: c.title,
                  subtitle: 'Double-Entry Ledger Position',
                  icon: c.icon,
                  metricValue: c.value,
                  metricCaption:
                    c.tone === 'green'
                      ? 'Positive net balance'
                      : c.tone === 'danger'
                      ? 'Net liability / obligation'
                      : 'Ledger account balance',
                  tone: c.tone === 'green' ? 'green' : c.tone === 'danger' ? 'danger' : 'default',
                  description: c.note,
                  fields: [
                    {
                      label: 'Account Balance',
                      value: c.value,
                      tone: c.tone === 'green' ? 'green' : c.tone === 'danger' ? 'danger' : 'mono',
                    },
                    {
                      label: 'Classification',
                      value: c.title === 'Net Revenue' ? 'Platform Income' : 'Balance Sheet',
                      tone: 'brand',
                    },
                  ],
                  actionLabel: 'Open Ledger',
                  actionPath: '/money/ledger',
                })
              }
            />
          ))}
        </div>
      </section>

      {/* PDF Page 4: Collections Trend Chart + Why Available Cash is Negative */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-8 min-w-0">
          <AnalyticsExplorerChart
            title="Collections, revenue and host payables"
            subtitle="Position at each date and time, in ₹"
            labelsByRange={LIQUIDITY_LABELS}
            series={LIQUIDITY_SERIES}
            defaultActiveKeys={['collections', 'payables', 'net_revenue']}
            defaultRange="30d"
            annotations={[
              { index: 2, label: 'Reconciliation', note: 'Bank ledger synced with Razorpay settlement payout.' },
              { index: 6, label: 'GST reserve', note: 'Accrued GST liability updated for current period.' },
            ]}
            className="h-full"
          />
        </div>

        <aside className="xl:col-span-4 bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-base font-bold tracking-tight text-[#2b0a14] dark:text-white">
                Why available cash is negative
              </h2>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
                Bank − host payables − GST liability
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[#4d3634] dark:text-[#d9c4c0] font-medium">
                    Bank balance − GST liability
                  </span>
                  <span className="font-mono font-bold text-[#2b0a14] dark:text-white tabular-nums">
                    −₹0.05
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden flex justify-end">
                  <div className="h-full w-[1%] bg-[#8c716d] rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[#4d3634] dark:text-[#d9c4c0] font-medium">
                    Host payables
                  </span>
                  <span className="font-mono font-bold text-[#17603c] dark:text-[#4ade80] tabular-nums">
                    −₹64,326.18
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden">
                  <div className="bar-grow-x h-full w-full bg-[#10b981] rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-bold text-[#2b0a14] dark:text-white">
                    Available business cash
                  </span>
                  <span className="font-mono font-bold text-[#b42318] dark:text-[#f87171] tabular-nums">
                    −₹64,326.23
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden">
                  <div className="bar-grow-x h-full w-full bg-[#d92d20] rounded-full" />
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[10.5px] text-[#8c716d] dark:text-[#9c8480] tabular-nums">
                  <span>−₹64.3K</span>
                  <span>0</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#fde8e6]/80 dark:bg-[#331012] border border-[#f5c2cd] dark:border-[#7a2323] p-4 flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-[#d92d20] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              !
            </span>
            <div className="text-xs leading-relaxed">
              <div className="font-bold text-[#912018] dark:text-[#fecaca]">
                Shortfall to settle hosts
              </div>
              <p className="text-[#6b2d2a] dark:text-[#f0c7c4] mt-0.5">
                Bank cash net of GST is ₹0.05 below zero, so the ₹64,326.18 owed to hosts is waiting on Razorpay settlement.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Section 2 & 3: Revenue/Tax + Clearing/Gateway */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="space-y-3">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Revenue &amp; Tax Breakdown
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {revenueTaxCards.map((c) => (
              <div
                key={c.title}
                role="button"
                tabIndex={0}
                onClick={() =>
                  openCardDetail({
                    title: c.title,
                    subtitle: 'Revenue & Tax Breakdown',
                    icon: 'indian-rupee-sign',
                    metricValue: c.value,
                    description: c.note,
                    actionLabel: 'View in Accounts',
                    actionPath: '/money/ledger',
                  })
                }
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-medium text-[#6b524f] dark:text-[#b39a96]">
                  {c.title}
                </div>
                <div className="mt-1.5 font-mono text-lg font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {c.value}
                </div>
                <p className="mt-1 text-[11px] text-[#8c716d] dark:text-[#b39a96]">{c.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Clearing &amp; Gateway Accounts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {clearingGatewayCards.map((c) => (
              <div
                key={c.title}
                role="button"
                tabIndex={0}
                onClick={() =>
                  openCardDetail({
                    title: c.title,
                    subtitle: 'Clearing & Gateway Account',
                    icon: 'credit-card',
                    metricValue: c.value,
                    description: c.note,
                    actionLabel: 'View in History',
                    actionPath: '/money/journal',
                  })
                }
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 cursor-pointer transition-colors"
              >
                <div className="text-xs font-medium text-[#6b524f] dark:text-[#b39a96]">
                  {c.title}
                </div>
                <div className="mt-1.5 font-mono text-lg font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {c.value}
                </div>
                <p className="mt-1 text-[11px] text-[#8c716d] dark:text-[#b39a96]">{c.note}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function PayoutsPage() {
  const { showToast } = useAdmin();
  const [tab, setTab] = useState<'All' | 'Pending' | 'Approved' | 'Paid' | 'Rejected' | 'Clearing'>('All');
  const [reconciling, setReconciling] = useState(false);

  const tabs = ['All', 'Pending', 'Approved', 'Paid', 'Rejected', 'Clearing'] as const;

  const handleReconcile = () => {
    setReconciling(true);
    setTimeout(() => {
      setReconciling(false);
      showToast('Payout reconciliation completed — 0 discrepancies');
    }, 250);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Payouts
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Approve, reject, and mark host payout requests as paid.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReconcile}
          className="h-9 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="refresh" size="xs" className={reconciling ? 'animate-spin' : ''} />
          <span>{reconciling ? 'Reconciling...' : 'Run reconcile'}</span>
        </button>
      </div>

      {/* 4 Payout KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Pending Requests"
          value="₹13,570.00"
          icon="clock"
          tone="brand"
          trend="2 pending"
          trendDirection="neutral"
          trendLabel="awaiting review"
          sparkline="flat"
        />
        <KpiStatCard
          label="Clearing Balance"
          value="₹64,326.18"
          icon="wallet"
          tone="blue"
          trend="+9.2%"
          trendDirection="up"
          trendLabel="accrued host payables"
          sparkline="climb"
        />
        <KpiStatCard
          label="Last Settled Batch"
          value="₹812.16"
          icon="check-circle"
          tone="green"
          trend="Settled"
          trendDirection="up"
          trendLabel="BATCH-2026-W50"
          sparkline="up"
        />
        <KpiStatCard
          label="Discrepancies"
          value={0}
          icon="shield-check"
          tone="amber"
          trend="Synced"
          trendDirection="up"
          trendLabel="T+2 cycle balanced"
          sparkline="steady"
        />
      </div>

      {/* Filter Segmented Bar */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Payout request statuses"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === t
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-[#8c716d] tabular-nums">
          Next Settlement · Fri, 18 Dec 2026
        </span>
      </div>

      {(() => {
        const PAYOUT_ROWS: Array<{
          id: string;
          host: string;
          method: string;
          requested: string;
          amount: string;
          status: 'Pending' | 'Approved' | 'Paid' | 'Rejected';
        }> = [
          { id: 'PO-2026-101', host: 'Aastha Nikhare', method: 'Razorpay IMPS · •••• 4412', requested: '21 Dec 2026', amount: '₹8,450.00', status: 'Pending' },
          { id: 'PO-2026-102', host: 'Diksha Karpe', method: 'Razorpay NEFT · •••• 8891', requested: '20 Dec 2026', amount: '₹5,120.00', status: 'Pending' },
          { id: 'PO-2026-103', host: 'Shruti Hinge', method: 'Razorpay IMPS · •••• 3104', requested: '19 Dec 2026', amount: '₹3,980.00', status: 'Approved' },
          { id: 'PO-2026-104', host: 'Shubham Datarkar', method: 'Razorpay NEFT · •••• 2219', requested: '15 Dec 2026', amount: '₹12,600.00', status: 'Paid' },
          { id: 'PO-2026-105', host: 'Sakshi Milmile', method: 'Razorpay IMPS · •••• 7740', requested: '12 Dec 2026', amount: '₹1,840.00', status: 'Rejected' },
        ];
        const rows =
          tab === 'All'
            ? PAYOUT_ROWS
            : PAYOUT_ROWS.filter(
                (r) =>
                  r.status === tab ||
                  (tab === 'Clearing' && (r.status === 'Pending' || r.status === 'Approved')),
              );
        const badgeCls = (s: string) =>
          s === 'Paid'
            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
            : s === 'Pending'
            ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
            : s === 'Approved'
            ? 'bg-[#eaf2ff] dark:bg-[#162544] text-[#2563eb] dark:text-[#60a5fa]'
            : 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]';
        return (
          <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <tr>
                    <th className="px-5 py-2.5">Request ID</th>
                    <th className="px-5 py-2.5">Host</th>
                    <th className="px-5 py-2.5">Transfer Rail</th>
                    <th className="px-5 py-2.5">Requested</th>
                    <th className="px-5 py-2.5 text-right">Amount</th>
                    <th className="px-5 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {rows.length > 0 ? (
                    rows.map((r) => (
                      <tr key={r.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                        <td className="px-5 py-3 font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0]">{r.id}</td>
                        <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">{r.host}</td>
                        <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{r.method}</td>
                        <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{r.requested}</td>
                        <td className="px-5 py-3 font-mono font-bold text-right text-[#2b0a14] dark:text-white">{r.amount}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${badgeCls(r.status)}`}>{r.status}</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    PAYOUT_ROWS.map((r) => (
                      <tr key={r.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                        <td className="px-5 py-3 font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0]">{r.id}</td>
                        <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">{r.host}</td>
                        <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{r.method}</td>
                        <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{r.requested}</td>
                        <td className="px-5 py-3 font-mono font-bold text-right text-[#2b0a14] dark:text-white">{r.amount}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${badgeCls(r.status)}`}>{r.status}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}
    </div>
  );
}

const LEDGER_ACCOUNTS: Record<
  string,
  {
    type: string;
    balance: string;
    entries: Array<{ date: string; ref: string; desc: string; side: 'DR' | 'CR'; amount: string; running: string }>;
  }
> = {
  '1000 — Bank (ASSET)': {
    type: 'Asset',
    balance: '₹2,48,390.00',
    entries: [
      { date: '20 Dec 2026', ref: 'JNL-2026-000105', desc: 'Razorpay settlement sweep · Batch W51', side: 'DR', amount: '+₹48,200.00', running: '₹2,48,390.00' },
      { date: '18 Dec 2026', ref: 'JNL-2026-000102', desc: 'Host payout batch disbursement (NEFT)', side: 'CR', amount: '−₹12,600.00', running: '₹2,00,190.00' },
      { date: '14 Dec 2026', ref: 'JNL-2026-000099', desc: 'Cloud infra invoice · AWS India', side: 'CR', amount: '−₹9,912.00', running: '₹2,12,790.00' },
      { date: '10 Dec 2026', ref: 'JNL-2026-000096', desc: 'Razorpay settlement sweep · Batch W50', side: 'DR', amount: '+₹34,850.00', running: '₹2,22,702.00' },
      { date: '04 Dec 2026', ref: 'JNL-2026-000090', desc: 'Opening operating reserve transfer', side: 'DR', amount: '+₹1,87,852.00', running: '₹1,87,852.00' },
    ],
  },
  '1010 — Razorpay Receivable (ASSET)': {
    type: 'Asset',
    balance: '₹67,709.60',
    entries: [
      { date: '16 Dec 2026', ref: 'JNL-2026-000094', desc: 'Membership payment · Razorpay clearing', side: 'DR', amount: '+₹1,016.10', running: '₹67,709.60' },
      { date: '16 Dec 2026', ref: 'JNL-2026-000093', desc: 'Course payment · Razorpay clearing', side: 'DR', amount: '+₹799.00', running: '₹66,693.50' },
      { date: '15 Dec 2026', ref: 'JNL-2026-000092', desc: 'Order payment · booking #13592000', side: 'DR', amount: '+₹1.00', running: '₹65,894.50' },
    ],
  },
  '2100 — Host Payables (LIABILITY)': {
    type: 'Liability',
    balance: '₹64,326.18',
    entries: [
      { date: '15 Dec 2026', ref: 'JNL-2026-000092', desc: 'Order settlement net host share', side: 'CR', amount: '+₹0.91', running: '₹64,326.18' },
      { date: '13 Oct 2026', ref: 'JNL-2026-000091', desc: 'Digital product host accrual', side: 'CR', amount: '+₹450.00', running: '₹64,325.27' },
    ],
  },
  '4000 — Platform Fee Revenue (INCOME)': {
    type: 'Income',
    balance: '₹3,385.73',
    entries: [
      { date: '15 Dec 2026', ref: 'JNL-2026-000092', desc: 'Booking platform fee (8%)', side: 'CR', amount: '+₹0.09', running: '₹3,385.73' },
    ],
  },
};

export function LedgerPage() {
  const { openCardDetail } = useAdmin();
  const [account, setAccount] = useState('1010 — Razorpay Receivable (ASSET)');
  const current = LEDGER_ACCOUNTS[account] ?? LEDGER_ACCOUNTS['1000 — Bank (ASSET)'];
  const ledgerPagination = usePagination(current.entries, 5, account);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Ledger
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          Per-account entries with running balance. Written strictly by the posting engine.
        </p>
      </div>

      {/* Account Selector + Balance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4">
          <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] mb-1.5">
            Chart of Accounts
          </label>
          <select
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          >
            {Object.keys(LEDGER_ACCOUNTS).map((acc) => (
              <option key={acc} value={acc}>
                {acc}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4">
          <div className="text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">
            Account Type
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="book-open-cover" size="xs" />
            </span>
            <div className="font-display text-lg font-bold text-[#2b0a14] dark:text-white truncate">
              {current.type}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4">
          <div className="text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">
            Closing Balance
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
              <FiIcon name="indian-rupee-sign" size="xs" />
            </span>
            <div className="font-mono text-xl font-bold text-[#960d32] dark:text-[#ff9fb0] tabular-nums truncate">
              <AnimatedNumber value={current.balance} />
            </div>
          </div>
        </div>
      </div>

      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {current.entries.length === 0 ? (
          <div className="py-14 px-4 text-center text-xs text-[#6b524f] dark:text-[#b39a96]">
            No entries recorded for {account} yet. Switch to Razorpay Receivable or Host Payables above to see entries.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <tr>
                  <th className="px-5 py-2.5">Date</th>
                  <th className="px-5 py-2.5">Journal Ref</th>
                  <th className="px-5 py-2.5">Description</th>
                  <th className="px-5 py-2.5">Side</th>
                  <th className="px-5 py-2.5 text-right">Amount</th>
                  <th className="px-5 py-2.5 text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {ledgerPagination.pageItems.map((e) => (
                  <tr
                    key={e.ref}
                    tabIndex={0}
                    onClick={() =>
                      openCardDetail({
                        title: e.ref,
                        subtitle: `${account} · ${e.date}`,
                        badge: e.side,
                        badgeTone: 'brand',
                        icon: 'book',
                        metricValue: e.amount,
                        metricCaption: `Running balance after posting: ${e.running}`,
                        description: e.desc,
                        fields: [
                          { label: 'Journal Ref', value: e.ref, tone: 'mono' },
                          { label: 'Posting Date', value: e.date, tone: 'mono' },
                          { label: 'Ledger Account', value: account, tone: 'default' },
                          { label: 'Posting Side', value: e.side, tone: 'brand' },
                          { label: 'Amount', value: e.amount, tone: 'green' },
                          { label: 'Running Balance', value: e.running, tone: 'mono' },
                        ],
                        bullets: [
                          e.desc,
                          'This entry matches the full transaction history.',
                        ],
                        actionLabel: 'View History',
                        actionPath: '/money/journal',
                      })
                    }
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        openCardDetail({
                          title: e.ref,
                          subtitle: `${account} · ${e.date}`,
                          badge: e.side,
                          badgeTone: 'brand',
                          icon: 'book',
                          metricValue: e.amount,
                          metricCaption: `Running balance after posting: ${e.running}`,
                          description: e.desc,
                          fields: [
                            { label: 'Journal Ref', value: e.ref, tone: 'mono' },
                            { label: 'Posting Date', value: e.date, tone: 'mono' },
                            { label: 'Ledger Account', value: account, tone: 'default' },
                            { label: 'Posting Side', value: e.side, tone: 'brand' },
                            { label: 'Amount', value: e.amount, tone: 'green' },
                            { label: 'Running Balance', value: e.running, tone: 'mono' },
                          ],
                          bullets: [
                            e.desc,
                            'This entry matches the full transaction history.',
                          ],
                          actionLabel: 'View History',
                          actionPath: '/money/journal',
                        });
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
                  >
                    <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap">
                      {e.date}
                    </td>
                    <td className="px-5 py-3 font-mono font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">
                      {e.ref}
                    </td>
                    <td className="px-5 py-3 text-[#2b0a14] dark:text-[#d9c4c0]">{e.desc}</td>
                    <td className="px-5 py-3 font-mono text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                      {e.side}
                    </td>
                    <td className="px-5 py-3 font-mono text-right font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                      {e.amount}
                    </td>
                    <td className="px-5 py-3 font-mono text-right text-[#2b0a14] dark:text-white tabular-nums">
                      {e.running}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {current.entries.length > 0 && (
          <PaginationBar
            page={ledgerPagination.page}
            pageSize={ledgerPagination.pageSize}
            totalItems={ledgerPagination.totalItems}
            totalPages={ledgerPagination.totalPages}
            onPageChange={ledgerPagination.setPage}
            onPageSizeChange={ledgerPagination.setPageSize}
            itemLabel="entries"
          />
        )}
      </section>
    </div>
  );
}

interface JournalRecord {
  entry: string;
  date: string;
  isoDate: string;
  source: string;
  desc: string;
  amount: string;
  debit: string;
  credit: string;
  reversed?: boolean;
}

const INITIAL_JOURNAL: JournalRecord[] = [
  {
    entry: 'JNL-2026-000094',
    date: '16 Dec 2026',
    isoDate: '2026-12-16',
    source: 'MEMBERSHIP_PAYMENT',
    desc: 'Membership payment — charge c6203796-01ff-41f4-a351-2ec259...',
    amount: '₹1,016.10',
    debit: '1010 Razorpay Receivable',
    credit: '4020 Subscription Revenue',
  },
  {
    entry: 'JNL-2026-000093',
    date: '16 Dec 2026',
    isoDate: '2026-12-16',
    source: 'COURSE_PAYMENT',
    desc: 'Course payment — purchase cf973ab7-6772-467c-9297-a653572...',
    amount: '₹799.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables / 4010 Commission',
  },
  {
    entry: 'JNL-2026-000092',
    date: '15 Dec 2026',
    isoDate: '2026-12-15',
    source: 'ORDER_PAYMENT',
    desc: 'Order payment — booking 13592000-63a9-4d0e-9b65-3e810d952...',
    amount: '₹1.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables + 4000 Platform Fee',
  },
  {
    entry: 'JNL-2026-000091',
    date: '13 Oct 2026',
    isoDate: '2026-10-13',
    source: 'PRODUCT_PAYMENT',
    desc: 'Product payment — purchase 327aa8b1-9fbf-46b3-90e6-bef162e7...',
    amount: '₹499.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables',
  },
  {
    entry: 'JNL-2026-000090',
    date: '16 Oct 2026',
    isoDate: '2026-10-16',
    source: 'PRODUCT_PAYMENT',
    desc: 'Product payment — purchase 2ff1f3a6-23be-42eb-a5b6-25674c6...',
    amount: '₹299.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables',
  },
  {
    entry: 'JNL-2026-000089',
    date: '17 Oct 2026',
    isoDate: '2026-10-17',
    source: 'PRODUCT_PAYMENT',
    desc: 'Product payment — purchase 6946a4ce-3c55-409c-952d-b825f...',
    amount: '₹199.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables',
  },
  {
    entry: 'JNL-2026-000088',
    date: '19 Oct 2026',
    isoDate: '2026-10-19',
    source: 'PRODUCT_PAYMENT',
    desc: 'Product payment — purchase 4b0c2dcb-7bb6-4929-b010-1e6792...',
    amount: '₹399.00',
    debit: '1010 Razorpay Receivable',
    credit: '2100 Host Payables',
  },
];

export function JournalPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [records, setRecords] = useState<JournalRecord[]>(INITIAL_JOURNAL);
  const [source, setSource] = useState('All sources');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [actionMode, setActionMode] = useState<null | 'refund' | 'transfer' | 'adjustment'>(null);
  const [formAmount, setFormAmount] = useState('');
  const [formDesc, setFormDesc] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (source !== 'All sources' && r.source !== source) return false;
      if (fromDate && r.isoDate < fromDate) return false;
      if (toDate && r.isoDate > toDate) return false;
      if (q && !r.entry.toLowerCase().includes(q) && !r.desc.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [records, source, fromDate, toDate, search]);
  const journalPagination = usePagination(visible, 5, `${source}|${fromDate}|${toDate}|${search}`);

  const submitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount.trim()) return;
    const nextNum = 95 + (records.length - INITIAL_JOURNAL.length);
    const sourceMap = {
      refund: 'REFUND_ENTRY',
      transfer: 'BANK_TRANSFER',
      adjustment: 'MANUAL_ADJUSTMENT',
    };
    const nextEntry: JournalRecord = {
      entry: `JNL-2026-0000${nextNum}`,
      date: '18 Dec 2026',
      isoDate: '2026-12-18',
      source: sourceMap[actionMode!],
      desc: formDesc.trim() || `${sourceMap[actionMode!]} posted by Super Admin`,
      amount: `₹${formAmount.trim()}`,
      debit: actionMode === 'transfer' ? '1000 Bank' : '2100 Host Payables',
      credit: actionMode === 'transfer' ? '1010 Razorpay Receivable' : '1000 Bank',
    };
    setRecords((prev) => [nextEntry, ...prev]);
    showToast(`Posted ${nextEntry.entry} (${nextEntry.amount})`);
    setFormAmount('');
    setFormDesc('');
    setActionMode(null);
  };

  const reverseRecord = (entryId: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.entry === entryId ? { ...r, reversed: true } : r))
    );
    showToast(`Posted reversal entry for ${entryId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Journal
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            Permanent transaction history · {87 + records.length} total entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActionMode((m) => (m === 'refund' ? null : 'refund'))}
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            Record refund
          </button>
          <button
            type="button"
            onClick={() => setActionMode((m) => (m === 'transfer' ? null : 'transfer'))}
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            Record bank transfer
          </button>
          <button
            type="button"
            onClick={() => setActionMode((m) => (m === 'adjustment' ? null : 'adjustment'))}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
          >
            New adjustment
          </button>
        </div>
      </div>

      {actionMode && (
        <form
          onSubmit={submitEntry}
          className="bg-[#fdf2f4] dark:bg-[#2a0c15] border border-[#f5c2cd] dark:border-[#5c0820] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0] mb-1">
              Amount (INR)
            </label>
            <input
              type="number"
              required
              min="1"
              value={formAmount}
              onChange={(e) => setFormAmount(e.target.value)}
              placeholder="e.g. 500"
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono text-[#2b0a14] dark:text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0] mb-1">
              Posting Reference / Memo
            </label>
            <input
              type="text"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder={`Memo for ${actionMode}...`}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
            >
              Post Entry
            </button>
            <button
              type="button"
              onClick={() => setActionMode(null)}
              className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#4d3634] dark:text-[#d9c4c0]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] mb-1">
            Search
          </label>
          <div className="relative">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Entry or description..."
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] mb-1">
            Source
          </label>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          >
            <option>All sources</option>
            <option>MEMBERSHIP_PAYMENT</option>
            <option>COURSE_PAYMENT</option>
            <option>ORDER_PAYMENT</option>
            <option>PRODUCT_PAYMENT</option>
            <option>REFUND_ENTRY</option>
            <option>BANK_TRANSFER</option>
            <option>MANUAL_ADJUSTMENT</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] mb-1">
            From
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] mb-1">
            To
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          />
        </div>
      </div>

      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Entry</th>
                <th className="px-5 py-2.5">Date</th>
                <th className="px-5 py-2.5">Source</th>
                <th className="px-5 py-2.5">Description</th>
                <th className="px-5 py-2.5 text-right">Amount</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {journalPagination.pageItems.map((row) => (
                <tr
                  key={row.entry}
                  tabIndex={0}
                  onClick={() =>
                    openCardDetail({
                      title: row.entry,
                      subtitle: `Journal Entry · ${row.date}`,
                      badge: row.reversed ? 'Reversed' : 'Posted',
                      badgeTone: row.reversed ? 'danger' : 'green',
                      icon: 'receipt',
                      metricValue: row.amount,
                      metricCaption: `Source: ${row.source}`,
                      tone: row.reversed ? 'danger' : 'green',
                      description: row.desc,
                      fields: [
                        { label: 'Entry ID', value: row.entry, tone: 'mono' },
                        { label: 'Date', value: row.date, tone: 'mono' },
                        { label: 'Source', value: row.source, tone: 'brand' },
                        { label: 'Status', value: row.reversed ? 'Reversed' : 'Posted', tone: row.reversed ? 'danger' : 'green' },
                        { label: 'Debit Leg', value: `${row.debit} (${row.amount})`, tone: 'mono' },
                        { label: 'Credit Leg', value: `${row.credit} (${row.amount})`, tone: 'mono' },
                      ],
                      bullets: [
                        row.desc,
                        'Money in and money out are balanced in your records.',
                      ],
                      actionLabel: 'Open Ledger',
                      actionPath: '/money/ledger',
                    })
                  }
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      openCardDetail({
                        title: row.entry,
                        subtitle: `Journal Entry · ${row.date}`,
                        badge: row.reversed ? 'Reversed' : 'Posted',
                        badgeTone: row.reversed ? 'danger' : 'green',
                        icon: 'receipt',
                        metricValue: row.amount,
                        metricCaption: `Source: ${row.source}`,
                        tone: row.reversed ? 'danger' : 'green',
                        description: row.desc,
                        fields: [
                          { label: 'Entry ID', value: row.entry, tone: 'mono' },
                          { label: 'Date', value: row.date, tone: 'mono' },
                          { label: 'Source', value: row.source, tone: 'brand' },
                          { label: 'Status', value: row.reversed ? 'Reversed' : 'Posted', tone: row.reversed ? 'danger' : 'green' },
                          { label: 'Debit Leg', value: `${row.debit} (${row.amount})`, tone: 'mono' },
                          { label: 'Credit Leg', value: `${row.credit} (${row.amount})`, tone: 'mono' },
                        ],
                        bullets: [
                          row.desc,
                          'Money in and money out are balanced in your records.',
                        ],
                        actionLabel: 'Open Ledger',
                        actionPath: '/money/ledger',
                      });
                    }
                  }}
                  className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3 font-mono font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">
                    {row.entry}
                  </td>
                  <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap tabular-nums">
                    {row.date}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]">
                      {row.source}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{row.desc}</td>
                  <td className="px-5 py-3 font-mono text-right font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    {row.amount}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {row.reversed ? (
                      <span className="text-[11px] font-mono text-[#8c716d]">Reversed</span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          reverseRecord(row.entry);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#960d32] dark:text-[#ff9fb0] hover:underline"
                      >
                        <FiIcon name="rotate-left" size="xs" />
                        <span>Reverse</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={journalPagination.page}
          pageSize={journalPagination.pageSize}
          totalItems={journalPagination.totalItems}
          totalPages={journalPagination.totalPages}
          onPageChange={journalPagination.setPage}
          onPageSizeChange={journalPagination.setPageSize}
          itemLabel="entries"
        />
      </section>
    </div>
  );
}

interface PlanCardItem {
  name: string;
  slug: string;
  status: 'ACTIVE' | 'ARCHIVED';
  price: string;
  sub: string;
  features: string[];
}

const INITIAL_PLANS: PlanCardItem[] = [
  { name: 'Starter (Legacy)', slug: 'starter_legacy', status: 'ARCHIVED', price: '₹0', sub: 'Commission: 9% · 0 subscribers', features: ['Unlimited Services', 'Unlimited Bookings/yr', '1 Calendar integration', '2 Reminder flows'] },
  { name: 'Starter', slug: 'free', status: 'ACTIVE', price: '₹0', sub: 'Commission: 9% · 12 subscribers', features: ['Unlimited Services', 'Unlimited Bookings/yr', '1 Calendar integration', '1 Reminder flow'] },
  { name: 'Starter (retired)', slug: 'starter', status: 'ARCHIVED', price: '₹0', sub: 'Commission: 9% · 0 subscribers', features: ['Unlimited Services', 'Unlimited Bookings/yr', '1 Calendar integration', '2 Reminder flows'] },
  { name: 'Pro (Founding)', slug: 'premium_founding', status: 'ARCHIVED', price: '₹761.86', sub: 'Early founding cohort pricing', features: ['Unlimited Services', 'Unlimited Calendar integrations', 'Custom branding', 'Priority payouts'] },
  { name: 'Pro', slug: 'premium', status: 'ACTIVE', price: '₹1,016.1', sub: 'Standard creator subscription · 1 subscriber', features: ['Unlimited Services', 'Unlimited Calendar integrations', '0% commission on bookings', 'Full analytics'] },
  { name: 'Meeticulous Active (Partner)', slug: 'creator', status: 'ACTIVE', price: '₹1,499', sub: 'Partner creator tier · 0 subscribers', features: ['Dedicated account manager', 'Custom domain', 'Priority onboarding', 'API access'] },
];

export function SubscriptionPlansPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [plans, setPlans] = useState<PlanCardItem[]>(INITIAL_PLANS);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCommission, setNewCommission] = useState('0');
  const [newStatus, setNewStatus] = useState<'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [newSub, setNewSub] = useState('');
  const [newFeatures, setNewFeatures] = useState(
    'Unlimited Services\nUnlimited Calendar integrations\n0% commission on bookings\nPriority support'
  );

  const activePlansCount = plans.filter((p) => p.status === 'ACTIVE').length;

  const toggleArchive = (slug: string) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.slug === slug
          ? { ...p, status: p.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE' }
          : p
      )
    );
    showToast('Updated plan status immediately');
  };

  const clonePlan = (plan: PlanCardItem) => {
    const cloned: PlanCardItem = {
      ...plan,
      name: `${plan.name} Copy`,
      slug: `${plan.slug}_copy_${Date.now().toString().slice(-3)}`,
      status: 'ARCHIVED',
      sub: 'Draft cloned tier · 0 subscribers',
    };
    setPlans((prev) => [cloned, ...prev]);
    showToast(`Cloned "${plan.name}"`);
  };

  const savePrice = (slug: string) => {
    if (!editPrice.trim()) return;
    setPlans((prev) =>
      prev.map((p) => (p.slug === slug ? { ...p, price: editPrice.startsWith('₹') ? editPrice : `₹${editPrice}` } : p))
    );
    setEditingSlug(null);
    showToast('Plan pricing updated');
  };

  const resetPlanForm = () => {
    setNewName('');
    setNewSlug('');
    setNewPrice('');
    setNewCommission('0');
    setNewStatus('ACTIVE');
    setNewSub('');
    setNewFeatures(
      'Unlimited Services\nUnlimited Calendar integrations\n0% commission on bookings\nPriority support'
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const cleanSlug =
      (newSlug.trim() || newName.trim())
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || `plan_${Date.now()}`;
    const features = newFeatures
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const commText = `Commission: ${newCommission.trim() || '0'}%`;
    setPlans((prev) => [
      {
        name: newName.trim(),
        slug: cleanSlug,
        status: newStatus,
        price: newPrice.trim() ? (newPrice.startsWith('₹') ? newPrice : `₹${newPrice}`) : '₹999',
        sub: newSub.trim() ? `${newSub.trim()} · 0 subscribers` : `${commText} · 0 subscribers`,
        features: features.length > 0 ? features : ['Unlimited Services', 'Priority support'],
      },
      ...prev,
    ]);
    showToast(`Created plan "${newName.trim()}"`);
    resetPlanForm();
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Subscription Plans
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Database-driven tiers — changes apply without deployment · {activePlansCount} active
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FiIcon name="plus" size="xs" />
          <span>New Plan</span>
        </button>
      </div>

      {/* 3 Tier Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Active Plans"
          value={activePlansCount}
          icon="credit-card"
          tone="green"
          trend={`${plans.length} total`}
          trendDirection="up"
          trendLabel="plan configurations"
          sparkline="steady"
        />
        <KpiStatCard
          label="Active Subscribers"
          value={13}
          icon="users"
          tone="blue"
          trend="12 Starter"
          trendDirection="up"
          trendLabel="· 1 Pro tier"
          sparkline="up"
        />
        <KpiStatCard
          label="Contracted Value"
          value="₹1,016.1"
          icon="indian-rupee-sign"
          tone="brand"
          trend="Annual"
          trendDirection="up"
          trendLabel="recurring commitment"
          sparkline="climb"
        />
      </div>

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSubmit={handleCreate}
        title="New Subscription Plan"
        subtitle="Create a pricing plan for hosts with its fees and included features."
        icon="credit-card"
        submitLabel="Publish Plan"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Plan Name *</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (!newSlug) {
                  setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
                }
              }}
              placeholder="e.g. Studio Annual"
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>Plan Key / Slug</label>
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="studio_annual"
              className={`${formInputClass} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Annual Price (₹) *</label>
            <input
              type="text"
              required
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="e.g. 999"
              className={`${formInputClass} font-mono`}
            />
          </div>
          <div>
            <label className={formLabelClass}>Booking Commission (%)</label>
            <input
              type="number"
              min={0}
              max={50}
              value={newCommission}
              onChange={(e) => setNewCommission(e.target.value)}
              placeholder="0"
              className={`${formInputClass} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Availability</label>
          <div className="grid grid-cols-2 gap-2">
            {(['ACTIVE', 'ARCHIVED'] as const).map((st) => (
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
                {st === 'ACTIVE' ? 'Active (Live now)' : 'Saved as Draft'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Short Summary</label>
          <input
            type="text"
            value={newSub}
            onChange={(e) => setNewSub(e.target.value)}
            placeholder="e.g. Best for growing coaching studios"
            className={formInputClass}
          />
        </div>

        <div>
          <label className={formLabelClass}>Included Features (one per line)</label>
          <textarea
            rows={4}
            value={newFeatures}
            onChange={(e) => setNewFeatures(e.target.value)}
            placeholder="Unlimited Services&#10;Priority payouts"
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div
            key={p.slug}
            className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#e0506f] p-5 flex flex-col justify-between space-y-4 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                    {p.name}
                  </h2>
                  <div className="font-mono text-[11px] text-[#8c716d]">{p.slug}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <DetailsTrigger
                    onClick={() =>
                      openCardDetail({
                        title: p.name,
                        subtitle: `Subscription Plan · ${p.slug}`,
                        badge: p.status,
                        badgeTone: p.status === 'ACTIVE' ? 'green' : 'neutral',
                        icon: 'credit-card',
                        metricValue: p.price,
                        metricCaption: 'per year',
                        description: p.sub,
                        bullets: p.features,
                        actionLabel: 'Edit Price',
                        onAction: () => {
                          setEditingSlug(p.slug);
                          setEditPrice(p.price);
                        },
                      })
                    }
                  />
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                      p.status === 'ACTIVE'
                        ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                        : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#b39a96]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                {editingSlug === p.slug ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-28 h-8 px-2.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#960d32] text-xs font-mono text-[#2b0a14] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => savePrice(p.slug)}
                      className="h-8 px-3 rounded-lg bg-[#960d32] text-white text-xs font-semibold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                      <AnimatedNumber value={p.price} />
                    </span>{' '}
                    <span className="text-xs text-[#6b524f] dark:text-[#b39a96]">/ year</span>
                  </>
                )}
                <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1">{p.sub}</p>
              </div>

              <ul className="mt-4 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] space-y-1.5 text-xs text-[#4d3634] dark:text-[#d9c4c0]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center justify-between">
                    <span>{f}</span>
                    <span className="text-[#17603c] dark:text-[#86efac] font-semibold">✓</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setEditingSlug(p.slug);
                  setEditPrice(p.price);
                }}
                className="h-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] font-medium text-[#2b0a14] dark:text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => clonePlan(p)}
                className="h-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] font-medium text-[#2b0a14] dark:text-white"
              >
                Clone
              </button>
              <button
                type="button"
                onClick={() => toggleArchive(p.slug)}
                className="h-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] font-medium text-[#960d32] dark:text-[#ff9fb0]"
              >
                {p.status === 'ACTIVE' ? 'Archive' : 'Restore'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
