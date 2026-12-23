import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { useAdmin } from '../context/AdminContext';
import {
  GST_INVOICES,
  GST_RETURN_MONTHS,
  GstExportPack,
  GstIssue,
  INITIAL_GST_EXPORTS,
  INITIAL_GST_ISSUES,
  INITIAL_ITC_BILLS,
} from '../data/adminModulesData';

export type GstSection =
  | 'overview'
  | 'issues'
  | 'settings'
  | 'returns'
  | 'reconciliation'
  | 'itc'
  | 'invoices'
  | 'transactions'
  | 'reports'
  | 'exports';

const GST_TABS: { id: GstSection; label: string; to: string }[] = [
  { id: 'overview', label: 'Overview', to: '/money/gst' },
  { id: 'issues', label: 'Action Center', to: '/money/gst/issues' },
  { id: 'settings', label: 'Settings', to: '/money/gst/settings' },
  { id: 'returns', label: 'Returns', to: '/money/gst/returns' },
  { id: 'reconciliation', label: 'Reconciliation', to: '/money/gst/reconciliation' },
  { id: 'itc', label: 'ITC', to: '/money/gst/itc' },
  { id: 'invoices', label: 'Invoices', to: '/money/gst/invoices' },
  { id: 'transactions', label: 'Transactions', to: '/money/gst/transactions' },
  { id: 'reports', label: 'Reports', to: '/money/gst/reports' },
  { id: 'exports', label: 'CA Exports', to: '/money/gst/exports' },
];

export function GstPage({ section }: { section: GstSection }) {
  const { showToast, openCardDetail } = useAdmin();
  const [fy, setFy] = useState('FY 2026-27');
  const [period, setPeriod] = useState('Month');
  const [month, setMonth] = useState('Dec');

  const [issues, setIssues] = useState<GstIssue[]>(INITIAL_GST_ISSUES);
  const [issueStatusFilter, setIssueStatusFilter] = useState('All');

  const [invoiceTab, setInvoiceTab] = useState<'All' | 'Sales' | 'Purchase' | 'Credit Notes' | 'Debit Notes' | 'Cancelled'>('All');
  const [txnStream, setTxnStream] = useState('All');
  const [txnGstin, setTxnGstin] = useState('');
  const [txnPos, setTxnPos] = useState('');

  const [reportType, setReportType] = useState('GST Summary');
  const [viewedReport, setViewedReport] = useState<string | null>('GST Summary · Dec 2026 (FY 2026-27)');

  const [exportsList, setExportsList] = useState<GstExportPack[]>(INITIAL_GST_EXPORTS);

  const highCount = issues.filter((i) => i.severity === 'high' && i.status !== 'resolved' && i.status !== 'n/a').length;
  const medCount = issues.filter((i) => i.severity === 'medium' && i.status !== 'resolved' && i.status !== 'n/a').length;
  const lowCount = issues.filter((i) => i.severity === 'low' && i.status !== 'resolved' && i.status !== 'n/a').length;
  const openReviewCount = issues.filter((i) => i.status === 'open' || i.status === 'reviewing').length;

  const filteredIssues = useMemo(
    () =>
      issues.filter((i) =>
        issueStatusFilter === 'All' ? true : i.status === issueStatusFilter
      ),
    [issues, issueStatusFilter]
  );

  const filteredInvoices = useMemo(
    () =>
      GST_INVOICES.filter((inv) =>
        invoiceTab === 'All' ? true : inv.type === invoiceTab
      ),
    [invoiceTab]
  );

  const filteredTxns = useMemo(
    () =>
      GST_INVOICES.filter((inv) => {
        if (txnStream !== 'All' && inv.stream !== txnStream) return false;
        if (txnGstin.trim() && !inv.gstin.toLowerCase().includes(txnGstin.trim().toLowerCase())) return false;
        if (txnPos.trim() && !inv.pos.includes(txnPos.trim())) return false;
        return true;
      }),
    [txnStream, txnGstin, txnPos]
  );

  const exportCsv = () => {
    const header = 'Date,Invoice,Stream,Buyer,GSTIN,POS,Taxable,CGST,SGST,IGST,Total';
    const rows = filteredTxns.map(
      (r) => `${r.date},${r.invoice},${r.stream},"${r.buyer}",${r.gstin},${r.pos},${r.taxable.toFixed(2)},${r.cgst.toFixed(2)},${r.sgst.toFixed(2)},${r.igst.toFixed(2)},${r.total.toFixed(2)}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gst-transactions-${month}-${fy.replace(/\s+/g, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported GST transactions CSV.', 'success');
  };

  const generatePack = (type: 'Monthly' | 'Full FY') => {
    const nowLabel = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    const pack: GstExportPack = {
      id: `ge-${Date.now()}`,
      name: type === 'Monthly' ? `GST Pack — ${month} 2026` : `Full Accounting Pack — ${fy}`,
      type,
      records: GST_INVOICES.length,
      taxable: 0.28,
      gst: 0.05,
      generated: nowLabel,
      status: 'complete',
    };
    setExportsList((prev) => [pack, ...prev]);
    showToast(`Generated "${pack.name}".`, 'success');
  };

  const periodBar = (showStatus = false) => (
    <div className="flex flex-wrap items-center gap-2.5">
      <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
        <span>Financial year</span>
        <select
          value={fy}
          onChange={(e) => setFy(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white"
        >
          <option>FY 2026-27</option>
          <option>FY 2025-26</option>
        </select>
      </label>
      <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
        <span>Period</span>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white"
        >
          <option>Month</option>
          <option>Quarter</option>
          <option>Annual</option>
        </select>
      </label>
      <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
        <span>Month</span>
        <select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white"
        >
          {GST_RETURN_MONTHS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      {showStatus && (
        <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
          <span>Status</span>
          <select
            value={issueStatusFilter}
            onChange={(e) => setIssueStatusFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white"
          >
            <option value="All">All</option>
            <option value="open">open</option>
            <option value="reviewing">reviewing</option>
            <option value="resolved">resolved</option>
            <option value="n/a">n/a</option>
          </select>
        </label>
      )}
    </div>
  );

  const headings: Record<GstSection, { title: string; subtitle: string }> = {
    overview: { title: 'GST', subtitle: `27AAGCL8815P1ZR · ${month} 2026` },
    issues: { title: 'GST Action Center', subtitle: 'Transactions that need attention — resolve, review or mark not-applicable' },
    settings: { title: 'GST Settings', subtitle: 'Registration, tax and invoice configuration (read-only)' },
    returns: { title: 'GST Returns', subtitle: 'Preparation & filing status per period (monthly filer)' },
    reconciliation: { title: 'GST Reconciliation', subtitle: 'Invoices vs ledger GST Payable (2100) — internal control check' },
    itc: { title: 'Input Tax Credit', subtitle: "ITC on the platform's own purchases" },
    invoices: { title: 'GST Invoices', subtitle: 'Tax invoices with CGST/SGST/IGST breakdown' },
    transactions: { title: 'GST Transactions', subtitle: 'Master GST register — every taxed supply, from the invoices ledger' },
    reports: { title: 'GST Reports', subtitle: 'Working papers for accounting & filing — GSTR-1/3B are working papers, not government files' },
    exports: { title: 'CA & Accounting Exports', subtitle: 'Generate a complete GST pack for your CA — zipped registers, working papers & summary' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            {headings[section].title}
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            {headings[section].subtitle}
          </p>
        </div>

        {section === 'transactions' && (
          <button
            type="button"
            onClick={exportCsv}
            className="h-9 px-4 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32] inline-flex items-center gap-1.5"
          >
            <FiIcon name="download" size="xs" />
            <span>Export CSV</span>
          </button>
        )}
      </div>

      {/* Sub-navigation strip */}
      <div className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-xl border border-[#ebdcd9] dark:border-[#3d1722] gap-0.5 text-xs font-medium">
        {GST_TABS.map((t) => (
          <Link
            key={t.id}
            to={t.to}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              section === t.id
                ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {section === 'overview' && (
        <div className="space-y-6">
          {periodBar()}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            <KpiStatCard
              label="Net GST Liability"
              value="₹0.05"
              icon="indian-rupee-sign"
              tone="brand"
              trend="Output − ITC"
              trendDirection="neutral"
              trendLabel="no input-GST data"
              infoText="Output GST minus eligible Input Tax Credit (ITC) for the selected period."
              onClick={() =>
                openCardDetail({
                  title: 'Net GST Liability',
                  subtitle: `${month} 2026 · ${fy}`,
                  icon: 'indian-rupee-sign',
                  metricValue: '₹0.05',
                  metricCaption: 'CGST ₹0.01 · SGST ₹0.00 · IGST ₹0.04',
                  chartData: [
                    { name: 'Output IGST', value: 0.04, color: '#0284c7' },
                    { name: 'Output CGST', value: 0.01, color: '#960d32' },
                  ],
                  fields: [
                    { label: 'Output CGST', value: '₹0.01', tone: 'mono' },
                    { label: 'Output SGST', value: '₹0.00', tone: 'mono' },
                    { label: 'Output IGST', value: '₹0.04', tone: 'mono' },
                    { label: 'Eligible ITC', value: '₹0.00', tone: 'green' },
                    { label: 'Net GST Liability', value: '₹0.05', tone: 'brand' },
                  ],
                  actionLabel: 'View Transactions',
                  actionPath: '/money/gst/transactions',
                })
              }
            />
            <KpiStatCard
              label="GST Collected"
              value="₹0.05"
              icon="wallet"
              tone="green"
              trend="Output GST"
              trendDirection="up"
              trendLabel="3 invoices"
              infoText="Total output GST charged on taxable commission supplies."
            />
            <KpiStatCard
              label="Taxable Value"
              value="₹0.28"
              icon="receipt"
              tone="blue"
              trend="3 invoices"
              trendDirection="up"
              trendLabel="across 3 streams"
              infoText="Total taxable supply base before GST calculation."
            />
            <KpiStatCard
              label="ITC Available"
              value="₹0.00"
              icon="shield-check"
              tone="neutral"
              trend="₹0.00 at risk"
              trendDirection="neutral"
              trendLabel="no input-GST captured"
              infoText="Input Tax Credit captured from vendor bills and expenses."
            />
          </div>

          <AnalyticsExplorerChart
            title="GST Liability & Supply Streams"
            subtitle={`Taxable value and output GST across ${month} 2026`}
            series={[
              {
                key: 'taxable',
                label: 'Taxable Value',
                color: '#0284c7',
                unit: 'currency',
                values: {
                  '7d': [0.02, 0.04, 0.05, 0.08, 0.14, 0.24, 0.28],
                  '30d': [0.01, 0.02, 0.04, 0.05, 0.08, 0.14, 0.18, 0.24, 0.28],
                  '90d': [0, 0.02, 0.04, 0.08, 0.14, 0.18, 0.24, 0.28],
                  mtd: [0.02, 0.04, 0.05, 0.08, 0.14, 0.18, 0.24, 0.28],
                },
              },
              {
                key: 'gst',
                label: 'Output GST',
                color: '#960d32',
                unit: 'currency',
                values: {
                  '7d': [0, 0.01, 0.01, 0.01, 0.03, 0.04, 0.05],
                  '30d': [0, 0, 0.01, 0.01, 0.01, 0.03, 0.03, 0.04, 0.05],
                  '90d': [0, 0, 0.01, 0.01, 0.03, 0.03, 0.04, 0.05],
                  mtd: [0, 0.01, 0.01, 0.01, 0.03, 0.03, 0.04, 0.05],
                },
              },
              {
                key: 'itc',
                label: 'ITC Available',
                color: '#16a34a',
                unit: 'currency',
                values: {
                  '7d': [0, 0, 0, 0, 0, 0, 0],
                  '30d': [0, 0, 0, 0, 0, 0, 0, 0, 0],
                  '90d': [0, 0, 0, 0, 0, 0, 0, 0],
                  mtd: [0, 0, 0, 0, 0, 0, 0, 0],
                },
              },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Liability breakdown
              </h2>
              <dl className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] text-xs">
                {[
                  ['Output CGST', '₹0.01'],
                  ['Output SGST', '₹0.00'],
                  ['Output IGST', '₹0.04'],
                  ['Total Output GST', '₹0.05'],
                  ['Less: Eligible ITC', '₹0.00'],
                  ['Net GST Liability', '₹0.05'],
                ].map(([label, val], i) => (
                  <div key={label} className={`py-2 flex items-center justify-between ${i === 3 || i === 5 ? 'font-bold text-[#2b0a14] dark:text-white' : 'text-[#6b524f] dark:text-[#b39a96]'}`}>
                    <dt>{label}</dt>
                    <dd className="font-mono tabular-nums">{val}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                GST health
              </h2>
              <dl className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] text-xs">
                {[
                  { label: 'Sales invoices reconciled', val: '0%', tone: 'danger' },
                  { label: 'ITC reconciliation', val: 'n/a', tone: 'neutral' },
                  { label: 'Return preparation', val: '0%', tone: 'neutral' },
                  { label: 'Invoices requiring attention', val: String(openReviewCount), tone: 'amber' },
                  { label: 'Tax mismatches', val: '1', tone: 'danger' },
                  { label: 'Missing GST information', val: '3', tone: 'amber' },
                ].map((row) => (
                  <div key={row.label} className="py-2 flex items-center justify-between">
                    <dt className="text-[#6b524f] dark:text-[#b39a96]">{row.label}</dt>
                    <dd
                      className={`font-mono font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                        row.tone === 'danger'
                          ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                          : row.tone === 'amber'
                          ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#d9c4c0]'
                      }`}
                    >
                      {row.val}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                By supply stream
              </h2>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96]">
                    <th className="py-2 text-left font-semibold">Stream</th>
                    <th className="py-2 text-right font-semibold">Taxable</th>
                    <th className="py-2 text-right font-semibold">GST</th>
                    <th className="py-2 text-right font-semibold">Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] font-mono">
                  {[
                    ['Commission_membership', '₹0.10', '₹0.02', '1'],
                    ['Commission_course', '₹0.10', '₹0.02', '1'],
                    ['Commission', '₹0.08', '₹0.01', '1'],
                  ].map(([st, tx, gs, cnt]) => (
                    <tr key={st}>
                      <td className="py-2 font-sans font-medium text-[#2b0a14] dark:text-white">{st}</td>
                      <td className="py-2 text-right">{tx}</td>
                      <td className="py-2 text-right">{gs}</td>
                      <td className="py-2 text-right">{cnt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Next filing
              </h2>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">Period: {month} 2026</p>
              <dl className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] text-xs">
                <div className="py-2.5 flex justify-between">
                  <dt className="font-semibold text-[#2b0a14] dark:text-white">GSTR-1</dt>
                  <dd className="text-[#6b524f] dark:text-[#b39a96]">11th of month after {month} 2026</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="font-semibold text-[#2b0a14] dark:text-white">GSTR-3B</dt>
                  <dd className="text-[#6b524f] dark:text-[#b39a96]">20th of month after {month} 2026</dd>
                </div>
              </dl>
              <p className="text-[11px] text-[#8c716d]">
                GSTR-1/3B working papers and returns tracking arrive in a later phase.
              </p>
            </section>
          </div>
        </div>
      )}

      {section === 'issues' && (
        <div className="space-y-5">
          {periodBar(true)}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            <KpiStatCard label="Open + reviewing" value={openReviewCount} icon="clock" tone="brand" infoText="Transactions awaiting GST resolution or manual verification." />
            <KpiStatCard label="High" value={highCount} icon="triangle-warning" tone="danger" infoText="High-severity mismatches or missing tax invoices." />
            <KpiStatCard label="Medium" value={medCount} icon="flag" tone="amber" infoText="Missing buyer GSTIN or secondary reconciliation notices." />
            <KpiStatCard label="Low" value={lowCount} icon="shield-check" tone="green" infoText="Minor formatting or informational items." />
          </div>

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold">Severity</th>
                    <th className="py-3 px-3 text-left font-semibold">Issue</th>
                    <th className="py-3 px-3 text-left font-semibold">Detail</th>
                    <th className="py-3 px-3 text-right font-semibold">Amount</th>
                    <th className="py-3 px-3 text-left font-semibold">Source</th>
                    <th className="py-3 px-4 text-right font-semibold">Set Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {filteredIssues.map((iss) => (
                    <tr key={iss.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase ${
                            iss.severity === 'high'
                              ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                              : iss.severity === 'medium'
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f]'
                          }`}
                        >
                          {iss.severity}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">
                        {iss.issue}
                      </td>
                      <td className="py-3 px-3 text-[#4d3634] dark:text-[#d9c4c0] min-w-[220px]">
                        {iss.detail}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{iss.amount}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#8c716d] whitespace-nowrap">
                        {iss.source}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={iss.status}
                          onChange={(e) => {
                            const status = e.target.value as GstIssue['status'];
                            setIssues((prev) =>
                              prev.map((x) => (x.id === iss.id ? { ...x, status } : x))
                            );
                            showToast(`Issue marked ${status}.`, 'info');
                          }}
                          className="h-7 px-2 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold"
                        >
                          <option value="open">open</option>
                          <option value="reviewing">reviewing</option>
                          <option value="resolved">resolved</option>
                          <option value="n/a">n/a</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            {
              title: 'GST registration',
              rows: [
                ['GSTIN', '27AAGCL8815P1ZR'],
                ['Legal name', 'LOCUTA TECH PRIVATE LIMITED'],
                ['PAN', 'AAGCL8815P'],
                ['CIN', 'U62010MH2025PTC474772'],
                ['State', 'Maharashtra (27)'],
                ['Address', 'H.NO.1161, W.NO.6, Mahadula, Koradi Tps, Kamptee, Koradi, Nagpur, Maharashtra 441111, India'],
                ['Registration type', 'Regular'],
                ['Status', 'active'],
              ],
            },
            {
              title: 'Tax configuration',
              rows: [
                ['GST rate', '18%'],
                ['TDS rate (194-O)', '1%'],
                ['TCS rate (§52)', '1%'],
                ['Default SAC', '998314'],
              ],
            },
            {
              title: 'Invoice configuration',
              rows: [
                ['Fiscal year', 'Apr–Mar (India)'],
                ['subscription series', 'BAS-SUB (SUB)'],
                ['booking series', 'BAS-BKG (BKG)'],
                ['commission series', 'BAS-COM (COM)'],
              ],
            },
            {
              title: 'Integrations',
              rows: [
                ['GST portal / GSP', 'not connected'],
                ['E-invoicing', 'off'],
                ['E-way bill', 'off'],
                ['Accounting', 'not connected'],
              ],
            },
          ].map((card) => (
            <section
              key={card.title}
              className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-3"
            >
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                {card.title}
              </h2>
              <dl className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] text-xs">
                {card.rows.map(([k, v]) => (
                  <div key={k} className="py-2 flex items-start justify-between gap-4">
                    <dt className="text-[#6b524f] dark:text-[#b39a96] shrink-0">{k}</dt>
                    <dd className="font-mono font-medium text-[#2b0a14] dark:text-white text-right break-words">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}

      {section === 'returns' && (
        <div className="space-y-5">
          {periodBar()}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GST_RETURN_MONTHS.map((m) => (
              <div
                key={m}
                className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-4 space-y-2.5"
              >
                <div className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                  {m}
                </div>
                <div className="flex items-center justify-between text-xs py-1 border-b border-[#f0e5e2] dark:border-[#3a121f]">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">GSTR-1</span>
                  <span className="text-[#8c716d] font-medium">not started</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">GSTR-3B</span>
                  <span className="text-[#8c716d] font-medium">not started</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'reconciliation' && (
        <div className="space-y-5">
          {periodBar()}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiStatCard label="Out GST (invoices)" value="₹0.05" icon="receipt" tone="blue" trendLabel="3 invoices" infoText="Sum of GST computed across issued tax invoices." />
            <KpiStatCard label="Ledger GST movement (2100)" value="₹0.09" icon="wallet" tone="brand" trendLabel="credit ₹0.09 · debit ₹0.00" infoText="Net journal entries posted to GST Payable account 2100." />
            <KpiStatCard label="Difference" value="−₹0.04" icon="shield-check" tone="green" trend="matched" trendDirection="neutral" infoText="Variance between invoice register and double-entry ledger." />
          </div>
          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">External source</h2>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-1">
              Not connected. GST-portal / GSP / accounting-software reconciliation can be wired into this framework later — no external integration is built.
            </p>
          </div>
        </div>
      )}

      {section === 'itc' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <KpiStatCard label="ITC Available" value="₹1,512.00" icon="shield-check" tone="green" infoText="Eligible input tax credit from verified vendor bills." />
            <KpiStatCard label="ITC Claimed" value="₹387.00" icon="check-circle" tone="blue" infoText="ITC already claimed in GSTR-3B for this period." />
            <KpiStatCard label="ITC Pending" value="₹324.00" icon="clock" tone="amber" infoText="Bills awaiting supplier GSTR-2B reflection." />
            <KpiStatCard label="ITC Rejected" value="₹270.00" icon="triangle-warning" tone="danger" infoText="Ineligible credit under Section 17(5)." />
            <KpiStatCard label="ITC Reversed" value="₹0.00" icon="refresh" tone="neutral" infoText="Credit reversed due to payment overdue > 180 days." />
            <KpiStatCard label="ITC at Risk" value="₹576.00" icon="shield-exclamation" tone="brand" infoText="Bills with POS or GSTIN mismatches requiring action." />
          </div>

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#3f1823] flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Input GST Vendor Bills (5)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold">Bill No</th>
                    <th className="py-3 px-3 text-left font-semibold">Vendor</th>
                    <th className="py-3 px-3 text-left font-semibold">GSTIN</th>
                    <th className="py-3 px-3 text-left font-semibold">Date</th>
                    <th className="py-3 px-3 text-right font-semibold">Taxable</th>
                    <th className="py-3 px-3 text-right font-semibold">ITC Amount</th>
                    <th className="py-3 px-4 text-left font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {INITIAL_ITC_BILLS.map((bill) => (
                    <tr key={bill.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-3 px-4 font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0]">{bill.billNo}</td>
                      <td className="py-3 px-3 font-medium text-[#2b0a14] dark:text-white">{bill.vendor}</td>
                      <td className="py-3 px-3 font-mono text-[#6b524f] dark:text-[#d9c4c0]">{bill.gstin}</td>
                      <td className="py-3 px-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{bill.date}</td>
                      <td className="py-3 px-3 font-mono text-right">₹{bill.taxable.toLocaleString('en-IN')}.00</td>
                      <td className="py-3 px-3 font-mono font-bold text-right text-[#2b0a14] dark:text-white">₹{bill.itcAmount.toLocaleString('en-IN')}.00</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            bill.status === 'Available' || bill.status === 'Claimed'
                              ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]'
                              : bill.status === 'Pending'
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                          }`}
                        >
                          {bill.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'invoices' && (
        <div className="space-y-4">
          {periodBar()}
          <div className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg border border-[#ebdcd9] dark:border-[#3d1722] text-xs font-medium">
            {(['All', 'Sales', 'Purchase', 'Credit Notes', 'Debit Notes', 'Cancelled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setInvoiceTab(tab)}
                className={`px-3 py-1 rounded-md whitespace-nowrap ${
                  invoiceTab === tab
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold">Invoice</th>
                    <th className="py-3 px-3 text-left font-semibold">Date</th>
                    <th className="py-3 px-3 text-left font-semibold">Buyer</th>
                    <th className="py-3 px-3 text-left font-semibold">GSTIN</th>
                    <th className="py-3 px-3 text-right font-semibold">POS</th>
                    <th className="py-3 px-3 text-right font-semibold">Taxable</th>
                    <th className="py-3 px-3 text-right font-semibold">CGST</th>
                    <th className="py-3 px-3 text-right font-semibold">SGST</th>
                    <th className="py-3 px-3 text-right font-semibold">IGST</th>
                    <th className="py-3 px-4 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] font-mono tabular-nums">
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center font-sans text-[#8c716d]">
                        No invoices in this category.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => (
                      <tr key={inv.invoice} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                        <td className="py-3 px-4 font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">{inv.invoice}</td>
                        <td className="py-3 px-3 font-sans whitespace-nowrap">{inv.date}</td>
                        <td className="py-3 px-3 font-sans">{inv.buyer}</td>
                        <td className="py-3 px-3">{inv.gstin}</td>
                        <td className="py-3 px-3 text-right">{inv.pos}</td>
                        <td className="py-3 px-3 text-right">₹{inv.taxable.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{inv.cgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{inv.sgst.toFixed(2)}</td>
                        <td className="py-3 px-3 text-right">₹{inv.igst.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-bold text-[#2b0a14] dark:text-white">₹{inv.total.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-2.5">
            {periodBar()}
            <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
              <span>Stream</span>
              <select value={txnStream} onChange={(e) => setTxnStream(e.target.value)} className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs">
                <option value="All">All</option>
                <option value="commission_membership">commission_membership</option>
                <option value="commission_course">commission_course</option>
                <option value="commission">commission</option>
              </select>
            </label>
            <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
              <span>Buyer GSTIN</span>
              <input value={txnGstin} onChange={(e) => setTxnGstin(e.target.value)} placeholder="27ABC…" className="h-8 w-32 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-xs" />
            </label>
            <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
              <span>Place of supply</span>
              <input value={txnPos} onChange={(e) => setTxnPos(e.target.value)} placeholder="e.g. 27" className="h-8 w-24 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-xs" />
            </label>
          </div>
          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold">Date</th>
                    <th className="py-3 px-3 text-left font-semibold">Invoice</th>
                    <th className="py-3 px-3 text-left font-semibold">Stream</th>
                    <th className="py-3 px-3 text-left font-semibold">Buyer</th>
                    <th className="py-3 px-3 text-right font-semibold">POS</th>
                    <th className="py-3 px-3 text-right font-semibold">Taxable</th>
                    <th className="py-3 px-3 text-right font-semibold">IGST</th>
                    <th className="py-3 px-4 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f] font-mono tabular-nums">
                  {filteredTxns.map((inv) => (
                    <tr key={inv.invoice} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-3 px-4 font-sans whitespace-nowrap">{inv.date}</td>
                      <td className="py-3 px-3 font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">{inv.invoice}</td>
                      <td className="py-3 px-3 text-[#6b524f] dark:text-[#d9c4c0]">{inv.stream}</td>
                      <td className="py-3 px-3 font-sans">{inv.buyer}</td>
                      <td className="py-3 px-3 text-right">{inv.pos}</td>
                      <td className="py-3 px-3 text-right">₹{inv.taxable.toFixed(2)}</td>
                      <td className="py-3 px-3 text-right">₹{inv.igst.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-bold text-[#2b0a14] dark:text-white">₹{inv.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'reports' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-2.5">
            {periodBar()}
            <label className="flex flex-col gap-0.5 text-[10px] text-[#8c716d]">
              <span>Report</span>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium">
                <option>GST Summary</option>
                <option>GSTR-1 Working Paper</option>
                <option>GSTR-3B Working Paper</option>
                <option>Commission Register</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => setViewedReport(`${reportType} · ${month} 2026 (${fy})`)}
              className="h-8 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
            >
              View
            </button>
          </div>
          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-6">
            {!viewedReport ? (
              <div className="py-10 text-center text-xs text-[#8c716d]">
                Pick a report and period, then View.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                  {viewedReport}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d]">
                    <div className="text-[10px] font-sans text-[#8c716d]">Invoices</div>
                    <div className="text-base font-bold text-[#2b0a14] dark:text-white">3</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d]">
                    <div className="text-[10px] font-sans text-[#8c716d]">Taxable Value</div>
                    <div className="text-base font-bold text-[#2b0a14] dark:text-white">₹0.28</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d]">
                    <div className="text-[10px] font-sans text-[#8c716d]">Output GST</div>
                    <div className="text-base font-bold text-[#960d32] dark:text-[#ff9fb0]">₹0.05</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d]">
                    <div className="text-[10px] font-sans text-[#8c716d]">Gross Total</div>
                    <div className="text-base font-bold text-[#17603c] dark:text-[#4ade80]">₹0.33</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {section === 'exports' && (
        <div className="space-y-5">
          <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              Generate a pack
            </h2>
            <div className="flex flex-wrap items-end gap-3">
              {periodBar()}
              <button
                type="button"
                onClick={() => generatePack('Monthly')}
                className="h-8 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
              >
                Generate Monthly GST Pack
              </button>
              <button
                type="button"
                onClick={() => generatePack('Full FY')}
                className="h-8 px-4 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
              >
                Generate Full Accounting Pack (FY)
              </button>
            </div>
            <p className="text-[11px] text-[#8c716d]">
              The Full Accounting Pack covers the whole financial year and adds a financial-transactions file for your accountant. GSTR-1/3B files are working papers, not government filing files.
            </p>
          </section>

          <section className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#3f1823]">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Export history
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#f0e5e2] dark:border-[#3a121f] text-[#6b524f] dark:text-[#b39a96]">
                    <th className="py-2.5 px-4 text-left font-semibold">Name</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Type</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Records</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Taxable</th>
                    <th className="py-2.5 px-3 text-right font-semibold">GST</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Generated</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Status</th>
                    <th className="py-2.5 px-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {exportsList.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2.5 px-4 font-semibold text-[#2b0a14] dark:text-white whitespace-nowrap">{ex.name}</td>
                      <td className="py-2.5 px-3">{ex.type}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{ex.records}</td>
                      <td className="py-2.5 px-3 text-right font-mono">₹{ex.taxable.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right font-mono">₹{ex.gst.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap">{ex.generated}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] text-[11px] font-semibold">
                          {ex.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => showToast(`Downloaded ${ex.name}.`, 'success')}
                          className="h-7 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold hover:border-[#960d32]"
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
