import { useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { PieChart } from '../../components/ui/pie-chart';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const MARKETING_TRAFFIC_SERIES = [
  {
    key: 'visits',
    label: 'Visits',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [180, 410, 470, 320, 740, 390, 140],
      '30d': [180, 410, 470, 320, 740, 390, 140, 290, 960, 840],
      '90d': [210, 380, 520, 440, 690, 580, 820, 960],
      mtd: [240, 420, 390, 680, 460, 890, 760],
    },
  },
  {
    key: 'social',
    label: 't.co / Social',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [12, 42, 68, 28, 34, 24, 10],
      '30d': [12, 42, 68, 28, 34, 24, 10, 36, 182, 74],
      '90d': [22, 38, 64, 48, 72, 92, 118, 164],
      mtd: [18, 44, 52, 68, 42, 148, 86],
    },
  },
  {
    key: 'organic',
    label: 'Organic / Google',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [18, 36, 28, 48, 390, 64, 14],
      '30d': [18, 36, 28, 48, 390, 64, 14, 92, 240, 290],
      '90d': [48, 84, 118, 142, 210, 188, 248, 290],
      mtd: [32, 64, 72, 240, 118, 218, 260],
    },
  },
];

const ACTIVATION_TREND_SERIES = [
  {
    key: 'signups',
    label: 'Signed up',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [2, 3, 1, 2, 3, 1, 1],
      '30d': [2, 4, 3, 5, 4, 2, 6, 4],
      '90d': [5, 7, 8, 9, 11, 10, 12, 13],
      mtd: [3, 4, 2, 5, 3, 4, 2],
    },
  },
  {
    key: 'listed',
    label: 'Listed Service',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [1, 2, 1, 1, 2, 1, 0],
      '30d': [1, 3, 2, 3, 3, 1, 4, 3],
      '90d': [3, 4, 5, 6, 7, 7, 8, 8],
      mtd: [2, 2, 1, 3, 2, 3, 1],
    },
  },
  {
    key: 'paid',
    label: 'First Paid Booking',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [0, 1, 0, 1, 1, 1, 0],
      '30d': [0, 1, 1, 1, 2, 1, 2, 1],
      '90d': [1, 1, 2, 2, 3, 3, 4, 4],
      mtd: [1, 1, 0, 1, 1, 1, 1],
    },
  },
];

export function MarketingPage() {
  const { hosts, openCardDetail, showToast } = useAdmin();

  const tools = [
    {
      key: 'posthog' as const,
      name: 'PostHog',
      desc: 'Product funnels, retention, paths, event explorer.',
      icon: 'chart-line-up',
      details: [
        '892 unique sessions recorded across creator storefronts',
        'Top funnel step: Profile Visit → Service Slot Select (18.4%)',
        'Direct & Host Profile Links convert at 2.18% checkout completion',
      ],
    },
    {
      key: 'ga4' as const,
      name: 'GA4',
      desc: 'Acquisition, channels, UTM attribution, Google Ads ROI.',
      icon: 'chart-histogram',
      details: [
        'Organic Search (Google): 286 visitors · 6 signups · 4 bookings',
        'Checkout conversion rate: 1.68% across all tracked UTM sources',
        'Avg session duration: 3m 18s across returning visitors',
      ],
    },
    {
      key: 'clarity' as const,
      name: 'Microsoft Clarity',
      desc: 'Session replays + heatmaps (where users click & rage-click).',
      icon: 'chart-pie',
      details: [
        'Rage clicks / dead friction rate: 1.2% (low friction)',
        'Highest scroll depth on 1:1 Career Guidance Session cards',
        'Mobile checkout tap accuracy: 98.1%',
      ],
    },
    {
      key: 'all' as const,
      name: 'Meta Events Manager',
      desc: 'Pixel + Conversions API events, ad campaign conversions.',
      icon: 'bolt',
      details: [
        'Conversions API events active for ViewContent, InitiateCheckout, and Purchase',
        'Server-side deduplication enabled for booking settlements',
        'Visits from social media links: 194 visitors',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Marketing & Performance
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            Owned KPIs from our database · deep-dive in the native tools below (as of 17 Dec 2026, 3:13 pm)
          </p>
        </div>

        <button
          type="button"
          onClick={() => showToast('Synced PostHog, GA4, and Clarity events')}
          className="h-9 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          Refresh data
        </button>
      </div>

      {/* Grouped Owned KPIs — All 6 Metrics Organized in 3 Executive Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Platform Revenue & GMV */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'Platform Revenue',
              subtitle: 'Owned Database Revenue KPIs',
              badge: '₹0.08 last 30d',
              badgeTone: 'green',
              icon: 'indian-rupee-sign',
              metricValue: '₹0.08',
              metricCaption: 'Take rate 8%',
              tone: 'green',
              description:
                'Realized platform commission from bookings and digital products, sourced directly from production ledger.',
              fields: [
                { label: 'GMV (bookings + products)', value: '₹1', tone: 'mono' },
                { label: 'Last 30d GMV', value: '₹1', tone: 'mono' },
                { label: 'Take Rate', value: '8%', tone: 'brand' },
              ],
            })
          }
          className="bg-[#fdf2f4] dark:bg-[#2a0c15] rounded-xl border border-[#f5c2cd] dark:border-[#5c0820] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#7a0a28] dark:text-[#ff9fb0]">
                Platform Revenue
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                ₹0.08 last 30d
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-white dark:bg-[#3d0516] border border-[#f5c2cd] dark:border-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="indian-rupee-sign" size="xs" />
              </span>
              <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                <AnimatedNumber value="₹0.08" />
              </span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5c2cd]/70 dark:border-[#5c0820] flex items-center justify-between text-[11px]">
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">GMV (bookings + products)</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                ₹1
              </div>
            </div>
            <div className="text-right">
              <div className="text-[#6b524f] dark:text-[#b39a96]">30d GMV · Take Rate</div>
              <div className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                ₹1 · take 8%
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Paid Bookings & Checkout Conversion */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'Booking → Paid',
              subtitle: 'Checkout Conversion Rate',
              badge: '8 of 15 created',
              badgeTone: 'green',
              icon: 'credit-card',
              metricValue: '53.3%',
              metricCaption: 'Paid bookings: 8',
              description:
                'Percentage of created booking sessions that successfully complete online payment settlement.',
              fields: [
                { label: 'Paid (All Time)', value: 8, tone: 'green' },
                { label: 'Paid (Last 30d)', value: 5, tone: 'mono' },
                { label: 'Total Bookings Created', value: 15, tone: 'mono' },
              ],
            })
          }
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                Booking → Paid
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                8 of 15 created
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="credit-card" size="xs" />
                </span>
                <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  <AnimatedNumber value="53.3%" />
                </span>
              </div>
              <span className="font-mono text-xs text-[#6b524f] dark:text-[#b39a96] tabular-nums shrink-0">
                Paid: <AnimatedNumber value={8} />
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#f5ecea] dark:bg-[#1b070d] overflow-hidden">
              <div className="bar-grow-x h-full rounded-full bg-[#960d32]" style={{ width: '53.3%' }} />
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] flex items-center justify-between text-[11px]">
            <span className="text-[#6b524f] dark:text-[#b39a96]">Paid Bookings</span>
            <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
              8 (5 last 30d · 15 total)
            </span>
          </div>
        </div>

        {/* Card 3: Hosts & Activation */}
        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            openCardDetail({
              title: 'Hosts & Supply',
              subtitle: 'Onboarding & Time to First Booking',
              badge: '+8 last 30d',
              badgeTone: 'green',
              icon: 'users',
              metricValue: hosts.length,
              metricCaption: 'Activation: 7.7%',
              description:
                'Supply-side health tracking total creators, registered guests, activation rate, and average time to first paid booking.',
              fields: [
                { label: 'Activated Hosts', value: `1 of ${hosts.length}`, tone: 'brand' },
                { label: 'Registered Guests', value: 10, tone: 'mono' },
                { label: 'Avg Time to 1st Booking', value: '~42.5d', tone: 'brand' },
              ],
            })
          }
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] p-4 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                Hosts &amp; Supply
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#17603c] dark:text-[#86efac] tabular-nums">
                +8 last 30d · 10 guests
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="users" size="xs" />
                </span>
                <span className="font-mono text-2xl font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  <AnimatedNumber value={hosts.length} />
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums shrink-0">
                Activation: 7.7%
              </span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] flex items-center justify-between text-[11px]">
            <div>
              <div className="text-[#6b524f] dark:text-[#b39a96]">Host Activation</div>
              <div className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                1 of {hosts.length} hosts · +1 30d
              </div>
            </div>
            <div className="text-right">
              <div className="text-[#6b524f] dark:text-[#b39a96]">Time to 1st Booking</div>
              <div className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                ~42.5d
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Traffic & Attribution Graph (GA Style with Date & Time + Notes) */}
      <AnalyticsExplorerChart
        title="Visits & Channel Attribution"
        subtitle="Compare total visits, social referrals, and organic traffic across any date and time"
        series={MARKETING_TRAFFIC_SERIES}
        defaultActiveKeys={['visits', 'social', 'organic']}
        defaultRange="30d"
        annotations={[
          { index: 1, label: 'IG Reel', note: 'Creator walkthrough reel drove referral spike.' },
          { index: 4, label: 'Webinar push', note: 'Live demo invite lifted organic search & direct visits.' },
          { index: 8, label: 'Email blast', note: 'Weekly host newsletter drove peak checkout traffic.' },
        ]}
      />

      {/* Open a Tool Panel */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b]">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Open a Tool
          </h2>
          <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-0.5">
            See connected tracking &amp; analytics tools
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[#f5ecea] dark:bg-[#3a121f]">
          {tools.map((tool) => (
            <button
              key={tool.name}
              type="button"
              onClick={() => {
                openCardDetail({
                  title: tool.name,
                  subtitle: 'Connected Analytics Tool',
                  icon: tool.icon,
                  description: tool.desc,
                  bullets: tool.details,
                  actionLabel: `Refresh ${tool.name}`,
                  onAction: () => showToast(`Refreshed ${tool.name} data`),
                });
              }}
              className="w-full px-4 sm:px-5 py-4 bg-white dark:bg-[#240b13] flex items-center gap-3.5 text-left hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 transition-colors group"
            >
              <span className="w-9 h-9 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name={tool.icon} size="md" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-display text-xs font-bold text-[#2b0a14] dark:text-white group-hover:text-[#960d32] dark:group-hover:text-[#ff9fb0] transition-colors">
                  <span>{tool.name}</span>
                  <FiIcon name="arrow-up-right-from-square" size="xs" className="text-[#8c716d]" />
                </div>
                <p className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 truncate">
                  {tool.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

interface FunnelStage {
  label: string;
  count: number;
  pct: number;
  color: string;
}

export function HostActivationPage() {
  const { showToast } = useAdmin();

  const [includeInternalTest, setIncludeInternalTest] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  const [testEmail, setTestEmail] = useState('sndatarkar@gmail.com');
  const [testPhone, setTestPhone] = useState('8637758344');
  const [testName, setTestName] = useState('Datarkar');

  const funnelStages: FunnelStage[] = includeInternalTest
    ? [
        { label: 'Signed up', count: 15, pct: 100, color: '#3d0516' },
        { label: 'Onboarded', count: 14, pct: 93, color: '#5c0820' },
        { label: 'Listed (priced)', count: 10, pct: 67, color: '#7a0a28' },
        { label: 'Shared link', count: 9, pct: 60, color: '#960d32' },
        { label: 'Got a booking', count: 6, pct: 40, color: '#b8224c' },
        { label: 'Paid booking', count: 5, pct: 33, color: '#d65a79' },
        { label: 'Payout', count: 1, pct: 7, color: '#ebdcd9' },
        { label: 'Activated (2+)', count: 4, pct: 27, color: '#ff9fb0' },
      ]
    : [
        { label: 'Signed up', count: 13, pct: 100, color: '#3d0516' },
        { label: 'Onboarded', count: 12, pct: 92, color: '#5c0820' },
        { label: 'Listed (priced)', count: 8, pct: 62, color: '#7a0a28' },
        { label: 'Shared link', count: 7, pct: 54, color: '#960d32' },
        { label: 'Got a booking', count: 4, pct: 31, color: '#b8224c' },
        { label: 'Paid booking', count: 4, pct: 31, color: '#d65a79' },
        { label: 'Payout', count: 0, pct: 0, color: '#ebdcd9' },
        { label: 'Activated (2+)', count: 3, pct: 23, color: '#ff9fb0' },
      ];

  const lifetimeGmv = includeInternalTest ? '₹51,420' : '₹48,255';
  const activeStage = funnelStages[activeStageIdx] ?? funnelStages[0];

  const pieData = funnelStages
    .filter((s) => s.count > 0)
    .map((s) => ({
      name: s.label,
      value: s.count,
      color: s.color,
    }));

  const stuckHosts = [
    {
      name: 'Sakshi Milmile',
      sub: 'sakshimilmile23@gmail.com · AI Trainer',
      phone: '—',
      stage: 'listed' as const,
      svcs: 2,
      days: 8,
    },
    {
      name: 'Aastha Dadure',
      sub: 'aasthadadure@gmail.com',
      phone: '—',
      stage: 'shared' as const,
      svcs: 4,
      days: 3,
    },
    {
      name: 'Shruti Hinge',
      sub: 'hingeshruti1@gmail.com',
      phone: '—',
      stage: 'shared' as const,
      svcs: 2,
      days: 3,
    },
    {
      name: 'Mohammad zeeshan sheikh',
      sub: 'mohammadzeeshansheikh0@gmail.com · Vibe Coder (VC)',
      phone: '—',
      stage: 'shared' as const,
      svcs: 2,
      days: 3,
    },
  ];
  const stuckPagination = usePagination(stuckHosts, 5);

  const handleTestSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail.trim() && !testPhone.trim()) {
      showToast('Enter an email or phone number to send test nudges');
      return;
    }
    showToast(`Sent all 4 test nudges to ${testName.trim() || testEmail.trim()}`);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Include internal/test toggle */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#960d32] dark:text-[#ff9fb0] text-balance">
            Host Activation
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-1">
            North Star: new hosts reaching their{' '}
            <strong className="font-semibold text-[#2b0a14] dark:text-white">first payout</strong>.
            {' '}Not signups.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] cursor-pointer select-none bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-lg px-3 py-2">
          <input
            type="checkbox"
            checked={includeInternalTest}
            onChange={(e) => {
              const checked = e.target.checked;
              setIncludeInternalTest(checked);
              showToast(checked ? 'Including internal/test hosts' : 'Excluding internal/test hosts');
            }}
            className="w-4 h-4 rounded border-[#d9c4c0] accent-[#960d32] cursor-pointer"
          />
          <span>Include internal/test</span>
        </label>
      </div>

      {/* Activation Funnel Breakdown (Pie Chart) */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#f5ecea] dark:border-[#3a121f]">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
              <FiIcon name="chart-pie" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>Activation Funnel Breakdown</span>
            </h2>
            <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-0.5">
              Stage-by-stage distribution from signup to repeat payout
            </p>
          </div>

          <div className="text-xs text-[#6b524f] dark:text-[#d9c4c0] bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] rounded-lg px-3 py-1.5 tabular-nums">
            Lifetime GMV (paid):{' '}
            <span className="font-mono font-bold text-[#2b0a14] dark:text-white">{lifetimeGmv}</span>
          </div>
        </div>

        <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 21st.dev Recharts Pie Chart */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-[290px]">
              <PieChart
                data={pieData}
                height={250}
                paddingAngle={2}
                cornerRadius={6}
                showLegend={false}
                activeName={activeStage.label}
                onActiveChange={(name) => {
                  if (!name) return;
                  const nextIdx = funnelStages.findIndex((s) => s.label === name);
                  if (nextIdx !== -1) setActiveStageIdx(nextIdx);
                }}
                onSliceClick={(item) => {
                  const nextIdx = funnelStages.findIndex((s) => s.label === item.name);
                  if (nextIdx !== -1) setActiveStageIdx(nextIdx);
                }}
                valueFormatter={(val, name) => {
                  const st = funnelStages.find((s) => s.label === name);
                  return st ? `${val} hosts (${st.pct}%)` : `${val} hosts`;
                }}
              />
            </div>

            <div className="mt-2 text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2b0a14] dark:text-white">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeStage.color }}
                />
                <span>{activeStage.label}</span>
                <span className="font-mono text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                  {activeStage.count} ({activeStage.pct}%)
                </span>
              </div>
            </div>
          </div>

          {/* All 8 Funnel Stages Legend / Breakdown List */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {funnelStages.map((stage, idx) => {
              const isSelected = activeStageIdx === idx;
              return (
                <button
                  key={stage.label}
                  type="button"
                  onMouseEnter={() => setActiveStageIdx(idx)}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? 'bg-[#ffe4ea] dark:bg-[#5c0820] border-[#e0506f] ring-1 ring-[#e0506f]'
                      : 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#e0506f]/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-black/10 dark:border-white/10"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-xs font-medium text-[#2b0a14] dark:text-white truncate">
                      {stage.label}
                    </span>
                  </span>
                  <span className="font-mono text-xs shrink-0 tabular-nums">
                    <span className="font-bold text-[#2b0a14] dark:text-white">{stage.count}</span>{' '}
                    <span className="text-[#6b524f] dark:text-[#b39a96]">({stage.pct}%)</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activation Velocity Trend */}
      <AnalyticsExplorerChart
        title="Host Activation Velocity"
        subtitle="Track signups, published services, and first paid bookings by date and time"
        series={ACTIVATION_TREND_SERIES}
        defaultActiveKeys={['signups', 'listed', 'paid']}
        defaultRange="30d"
        annotations={[
          { index: 3, label: 'WhatsApp nudge', note: 'Automated onboarding nudge boosted service publishing.' },
        ]}
      />

      {/* Test send — all 4 nudges to one recipient */}
      <section className="bg-[#fdf2f4] dark:bg-[#2a0c15] rounded-xl border border-[#f5c2cd] dark:border-[#5c0820] p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="font-display text-sm font-bold text-[#960d32] dark:text-[#ff9fb0]">
            Test send — all 4 nudges to one recipient
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-1">
            Bypasses the on/off gates; sends only to who you enter. WhatsApp needs the AiSensy templates approved first.
          </p>
        </div>

        <form onSubmit={handleTestSend} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Recipient email"
              aria-label="Recipient email"
              className="w-full h-10 px-3.5 rounded-lg bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
            />
            <input
              type="tel"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="Recipient phone"
              aria-label="Recipient phone"
              className="w-full h-10 px-3.5 rounded-lg bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono font-medium text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="Recipient name"
              aria-label="Recipient name"
              className="w-full sm:w-52 h-10 px-3.5 rounded-lg bg-white dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
            />
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Send test
            </button>
          </div>
        </form>
      </section>

      {/* Stuck: priced, no booking yet (4) */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b]">
          <h2 className="font-display text-sm font-bold text-[#960d32] dark:text-[#ff9fb0]">
            Stuck: priced, no booking yet{' '}
            <span className="font-mono text-[#6b524f] dark:text-[#b39a96]">({stuckHosts.length})</span>
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            The concierge call-list. Ask each: what stopped you sharing / getting booked?
          </p>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {stuckPagination.pageItems.map((item) => (
            <div key={item.sub} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] break-all mt-0.5">
                    {item.sub}
                  </div>
                </div>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                    item.stage === 'shared'
                      ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] border border-[#f5c2cd] dark:border-[#7a0a28]'
                      : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0] border border-[#ebdcd9] dark:border-[#4d202b]'
                  }`}
                >
                  {item.stage}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                <span>Phone: <strong className="font-mono text-[#2b0a14] dark:text-white">{item.phone}</strong></span>
                <span>Svcs: <strong className="font-mono text-[#2b0a14] dark:text-white">{item.svcs}</strong></span>
                <span>Days: <strong className="font-mono text-[#2b0a14] dark:text-white">{item.days}</strong></span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Host</th>
                <th className="px-5 py-2.5">Phone</th>
                <th className="px-5 py-2.5">Stage</th>
                <th className="px-5 py-2.5 text-right">Svcs</th>
                <th className="px-5 py-2.5 text-right">Days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {stuckPagination.pageItems.map((item) => (
                <tr key={item.sub} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                  <td className="px-5 py-3">
                    <div className="font-semibold text-[#2b0a14] dark:text-white">{item.name}</div>
                    <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-0.5">
                      {item.sub}
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">
                    {item.phone}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        item.stage === 'shared'
                          ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] border border-[#f5c2cd] dark:border-[#7a0a28]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0] border border-[#ebdcd9] dark:border-[#4d202b]'
                      }`}
                    >
                      {item.stage}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-right tabular-nums text-[#2b0a14] dark:text-white">
                    {item.svcs}
                  </td>
                  <td className="px-5 py-3 font-mono text-right tabular-nums text-[#2b0a14] dark:text-white">
                    {item.days}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={stuckPagination.page}
          pageSize={stuckPagination.pageSize}
          totalItems={stuckPagination.totalItems}
          totalPages={stuckPagination.totalPages}
          onPageChange={stuckPagination.setPage}
          onPageSizeChange={stuckPagination.setPageSize}
          itemLabel="hosts"
        />
      </section>
    </div>
  );
}
