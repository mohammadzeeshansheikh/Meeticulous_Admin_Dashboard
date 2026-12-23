import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { LiveLinkNetwork } from '../components/seo/LiveLinkNetwork';
import { useAdmin } from '../context/AdminContext';
import {
  INITIAL_SEO_PROPOSALS,
  SEARCH_CONSOLE_ROWS,
  SEO_ISSUES_DATA,
  SEO_PAGE_TYPE_COUNTS,
  SEO_PAGES_DATA,
  SeoFixProposal,
  SeoPageRow,
} from '../data/adminModulesData';

export type SeoSection =
  | 'dashboard'
  | 'services'
  | 'profiles'
  | 'products'
  | 'courses'
  | 'memberships'
  | 'blogs'
  | 'pages'
  | 'network'
  | 'issues'
  | 'fixes'
  | 'search-console';

const SECTION_TABS: { id: SeoSection; label: string; to: string }[] = [
  { id: 'dashboard', label: 'Dashboard', to: '/seo' },
  { id: 'services', label: 'Services', to: '/seo/services' },
  { id: 'profiles', label: 'Profiles', to: '/seo/profiles' },
  { id: 'products', label: 'Products', to: '/seo/products' },
  { id: 'courses', label: 'Courses', to: '/seo/courses' },
  { id: 'memberships', label: 'Memberships', to: '/seo/memberships' },
  { id: 'blogs', label: 'Blog', to: '/seo/blogs' },
  { id: 'pages', label: 'Pages', to: '/seo/pages' },
  { id: 'network', label: 'Link Network', to: '/seo/network' },
  { id: 'issues', label: 'Issues', to: '/seo/issues' },
  { id: 'fixes', label: 'Fixes', to: '/seo/fixes' },
  { id: 'search-console', label: 'Search Console', to: '/seo/search-console' },
];

const CATEGORY_META: Record<
  Exclude<SeoSection, 'dashboard' | 'network' | 'issues' | 'fixes' | 'search-console'>,
  { filterType: SeoPageRow['type']; totalLabel: string }
> = {
  services: { filterType: 'Services', totalLabel: '22 pages' },
  profiles: { filterType: 'Profiles', totalLabel: '8 pages' },
  products: { filterType: 'Products', totalLabel: '21 pages' },
  courses: { filterType: 'Courses', totalLabel: '13 pages' },
  memberships: { filterType: 'Memberships', totalLabel: '3 pages' },
  blogs: { filterType: 'Blog', totalLabel: '27 pages' },
  pages: { filterType: 'Pages', totalLabel: '174 pages' },
};

const SCORE_TONE = (val: number) =>
  val >= 90
    ? 'text-[#17603c] dark:text-[#4ade80] bg-[#e3f4ea] dark:bg-[#173624]'
    : val >= 80
    ? 'text-[#960d32] dark:text-[#ff9fb0] bg-[#fdf2f4] dark:bg-[#3d0516]'
    : val >= 65
    ? 'text-[#b45309] dark:text-[#fbbf24] bg-[#fef3c7] dark:bg-[#3f2c0b]'
    : 'text-[#b42318] dark:text-[#fca5a5] bg-[#fde8e6] dark:bg-[#3f1412]';

const SEO_TREND_SERIES = [
  {
    key: 'impressions',
    label: 'Impressions',
    color: '#0077b6',
    unit: 'count' as const,
    deltaLabel: '18.4%',
    deltaPositive: true,
    values: {
      '7d': [118, 134, 146, 139, 162, 178, 184],
      '30d': [28, 31, 34, 32, 36, 42, 48, 51, 49, 55, 59, 64, 61, 69, 75, 79, 82, 91, 95, 98, 102, 114, 118, 121, 134, 141, 146, 152, 168, 184],
      '90d': [410, 485, 520, 560, 615, 690, 740, 810, 880, 940, 995, 1042],
      mtd: [32, 38, 41, 46, 52, 57, 61, 68, 72, 79, 84, 92, 98, 105, 114, 121, 132, 145, 158, 171, 184],
    },
  },
  {
    key: 'clicks',
    label: 'Organic Clicks',
    color: '#e85d04',
    unit: 'count' as const,
    deltaLabel: '11.2%',
    deltaPositive: true,
    values: {
      '7d': [2, 3, 2, 4, 3, 5, 5],
      '30d': [0, 1, 0, 1, 1, 0, 1, 2, 0, 1, 1, 2, 1, 1, 2, 0, 1, 2, 2, 1, 2, 3, 2, 3, 2, 3, 4, 3, 4, 5],
      '90d': [8, 10, 12, 11, 15, 14, 18, 17, 19, 21, 22, 24],
      mtd: [0, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 2, 2, 3, 2, 3, 3, 4, 3, 4, 5],
    },
  },
  {
    key: 'avgGeo',
    label: 'Avg GEO Score',
    color: '#2a9d4f',
    unit: 'percent' as const,
    deltaLabel: '4.6%',
    deltaPositive: true,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [86, 87, 87, 88, 88, 89, 89],
      '30d': [82, 82, 83, 83, 83, 84, 84, 84, 84, 85, 85, 85, 85, 86, 86, 86, 86, 87, 87, 87, 87, 88, 88, 88, 88, 89, 89, 89, 89, 89],
      '90d': [76, 78, 79, 81, 82, 84, 85, 86, 87, 88, 88, 89],
      mtd: [84, 84, 84, 85, 85, 85, 86, 86, 86, 87, 87, 87, 87, 88, 88, 88, 88, 89, 89, 89, 89],
    },
  },
];

export function SeoGeoPage({ section }: { section: SeoSection }) {
  const { showToast, openCardDetail } = useAdmin();
  const [crawling, setCrawling] = useState(false);
  const [lastSync, setLastSync] = useState('Just now');

  // Table state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'seo' | 'geo' | 'impressions' | 'clicks'>('seo');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Issues state
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'P1' | 'P2' | 'P3'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'Onpage' | 'GEO' | 'Links' | 'Technical'>('ALL');

  // Fixes state
  const [proposals, setProposals] = useState<SeoFixProposal[]>(INITIAL_SEO_PROPOSALS);
  const [fixLevelFilter, setFixLevelFilter] = useState<'ALL' | 'AUTO' | 'REVIEW' | 'DO_NOT'>('ALL');
  const [fixStatusFilter, setFixStatusFilter] = useState<'proposed' | 'approved' | 'rejected' | 'ALL'>('proposed');

  const handleRunCrawl = () => {
    setCrawling(true);
    setTimeout(() => {
      setCrawling(false);
      setLastSync(
        new Intl.DateTimeFormat('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(new Date())
      );
      showToast('Crawl & Search Console sync complete — 268 pages verified.', 'success');
    }, 900);
  };

  const handleGenerateProposals = () => {
    setProposals([
      {
        id: 'fx-1',
        level: 'AUTO',
        rule: 'unique-meta-title',
        url: '/changelog/1.2.2',
        target: 'Append version suffix to duplicate release title',
        evidence: '3 changelog URLs share identical <title>',
        status: 'proposed',
      },
      {
        id: 'fx-2',
        level: 'REVIEW',
        rule: 'low-ctr-title-rewrite',
        url: '/glossary/placeholder-meeting',
        target: 'Rewrite meta title with clear value hook',
        evidence: '109 impressions, 0 clicks, rank 6.0',
        status: 'proposed',
      },
      {
        id: 'fx-3',
        level: 'REVIEW',
        rule: 'geo-answer-block',
        url: '/diksha-karpe/content-writer',
        target: 'Add concise 45-word FAQ summary for AI engines',
        evidence: 'SEO 80 vs GEO 50 (-30 pt readiness gap)',
        status: 'proposed',
      },
      {
        id: 'fx-4',
        level: 'AUTO',
        rule: 'internal-link-boost',
        url: '/snd/talk-about-meeticulous',
        target: 'Add contextual cross-links from /about & host profile',
        evidence: 'Only 2 inbound internal links detected',
        status: 'proposed',
      },
      {
        id: 'fx-5',
        level: 'DO_NOT',
        rule: 'canonical-redirect',
        url: '/glossary/advance-payment',
        target: 'Keep standalone glossary URL indexed',
        evidence: '111 impressions; merging risks losing long-tail reach',
        status: 'proposed',
      },
    ]);
    showToast('Generated 5 dry-run fix proposals.', 'success');
  };

  const activeCategoryMeta =
    section in CATEGORY_META
      ? CATEGORY_META[section as keyof typeof CATEGORY_META]
      : null;

  const filteredPages = useMemo(() => {
    if (!activeCategoryMeta) return [];
    const q = search.trim().toLowerCase();
    return SEO_PAGES_DATA.filter((row) => row.type === activeCategoryMeta.filterType)
      .filter((row) => !q || row.title.toLowerCase().includes(q) || row.url.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => {
        const diff = a[sortBy] - b[sortBy];
        return sortDir === 'asc' ? diff : -diff;
      });
  }, [activeCategoryMeta, search, sortBy, sortDir]);

  const filteredIssues = useMemo(
    () =>
      SEO_ISSUES_DATA.filter(
        (i) =>
          (severityFilter === 'ALL' || i.severity === severityFilter) &&
          (categoryFilter === 'ALL' || i.category === categoryFilter)
      ),
    [severityFilter, categoryFilter]
  );

  const filteredProposals = useMemo(
    () =>
      proposals.filter(
        (p) =>
          (fixLevelFilter === 'ALL' || p.level === fixLevelFilter) &&
          (fixStatusFilter === 'ALL' || p.status === fixStatusFilter)
      ),
    [proposals, fixLevelFilter, fixStatusFilter]
  );

  const toggleSort = (col: 'seo' | 'geo' | 'impressions' | 'clicks') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir(col === 'seo' || col === 'geo' ? 'asc' : 'desc');
    }
  };

  const openPageInspector = (row: SeoPageRow) => {
    openCardDetail({
      title: row.title,
      subtitle: `${row.type} · ${row.url}`,
      metricValue: `${row.seo} SEO`,
      icon: 'search',
      tone: row.seo >= 90 ? 'green' : row.seo >= 80 ? 'brand' : 'danger',
      description: 'Traditional search score combined with AI/GEO citation readiness.',
      fields: [
        { label: 'SEO Score', value: String(row.seo), tone: row.seo >= 90 ? 'green' : 'brand' },
        { label: 'GEO Readiness', value: String(row.geo), tone: row.geo >= 85 ? 'green' : 'danger' },
        { label: 'Impressions', value: String(row.impressions), tone: 'mono' },
        { label: 'Clicks (CTR)', value: `${row.clicks} (${row.ctr})`, tone: 'mono' },
        { label: 'Avg Rank', value: row.rank, tone: 'mono' },
        { label: 'Open Issues', value: String(row.issues), tone: row.issues > 0 ? 'danger' : 'green' },
      ],
      bullets: [
        `Indexed status: ${row.indexed ? 'Submitted & indexed' : 'Pending review'}.`,
        row.geo < 70
          ? 'GEO score lags behind SEO — add structured FAQ answers and entity summaries.'
          : 'Structured metadata and internal context are well-aligned for AI engines.',
      ],
      actionLabel: 'Open Fixes',
      actionPath: '/seo/fixes',
    });
  };

  return (
    <div className="space-y-5">
      {/* Shared Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            SEO &amp; GEO
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Traditional search health + AI/GEO readiness. List → inspect → diagnose → fix → measure.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-xs text-[#8c716d]">Synced {lastSync}</span>
          <button
            type="button"
            onClick={handleRunCrawl}
            disabled={crawling}
            className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7d0a29] disabled:opacity-70 text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
          >
            <FiIcon name="refresh" size="xs" className={crawling ? 'animate-spin' : ''} />
            <span>{crawling ? 'Syncing...' : 'Run crawl + sync'}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {SECTION_TABS.map((tab) => {
          const active = tab.id === section;
          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-[#960d32] text-white border-[#960d32] shadow-sm'
                  : 'bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32]/40'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* ── DASHBOARD ── */}
      {section === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            <KpiStatCard
              label="Avg SEO"
              value={91}
              icon="check"
              tone="green"
              infoText="Average technical and on-page SEO score across all 268 crawled pages."
              onClick={() =>
                openCardDetail({
                  title: 'Average SEO Health',
                  subtitle: '268 indexed pages across Meeticulous',
                  metricValue: '91 / 100',
                  icon: 'check',
                  tone: 'green',
                  fields: [
                    { label: 'Pages >= 90', value: '189', tone: 'green' },
                    { label: 'Pages 80-89', value: '77', tone: 'brand' },
                    { label: 'Below 80', value: '2', tone: 'danger' },
                  ],
                  actionLabel: 'Inspect Pages',
                  actionPath: '/seo/pages',
                })
              }
            />
            <KpiStatCard
              label="Avg GEO"
              value={89}
              icon="sparkles"
              tone="brand"
              infoText="Generative Engine Optimization readiness for AI answer engines and citations."
              onClick={() =>
                openCardDetail({
                  title: 'Average GEO Readiness',
                  subtitle: 'AI answer citation & entity clarity score',
                  metricValue: '89 / 100',
                  icon: 'sparkles',
                  tone: 'brand',
                  fields: [
                    { label: 'Blog GEO', value: '93', tone: 'green' },
                    { label: 'Services GEO', value: '82', tone: 'brand' },
                    { label: 'Weakest page', value: '50', tone: 'danger' },
                  ],
                  actionLabel: 'View Fixes',
                  actionPath: '/seo/fixes',
                })
              }
            />
            <KpiStatCard
              label="Indexed"
              value="268/268"
              icon="globe"
              tone="blue"
              infoText="All discovered public pages are currently submitted and indexed."
              onClick={() =>
                openCardDetail({
                  title: 'Index Coverage',
                  subtitle: 'Search Console submitted vs indexed URLs',
                  metricValue: '100%',
                  icon: 'globe',
                  tone: 'brand',
                  fields: [
                    { label: 'Indexed', value: '268', tone: 'green' },
                    { label: 'Excluded', value: '0', tone: 'mono' },
                    { label: 'Orphans', value: '0', tone: 'green' },
                  ],
                  actionLabel: 'Open Search Console',
                  actionPath: '/seo/search-console',
                })
              }
            />
            <KpiStatCard
              label="Needs attention"
              value={0}
              icon="triangle-warning"
              tone="amber"
              infoText="Critical P0/P1 blockers requiring immediate engineering intervention."
            />
            <KpiStatCard
              label="Clicks (28d)"
              value={24}
              icon="cursor-finger"
              tone="green"
              infoText="Total organic Google Search clicks captured in the trailing 28 days."
            />
            <KpiStatCard
              label="Impressions"
              value="1.0k"
              icon="eye"
              tone="neutral"
              infoText="Total organic search impressions across all indexed URLs."
            />
            <KpiStatCard
              label="Avg position"
              value="33.1"
              icon="chart-line-up"
              tone="blue"
              infoText="Average ranking position across tracked keywords in Search Console."
            />
            <KpiStatCard
              label="Improving / declining"
              value="10 / 7"
              icon="growth-chart-invest"
              tone="brand"
              infoText="URLs moving up versus moving down in average ranking over the past 28 days."
            />
          </div>

          <AnalyticsExplorerChart
            title="Search Visibility & GEO Readiness"
            subtitle="Dynamic date & time range across organic impressions, clicks, and AI readiness"
            series={SEO_TREND_SERIES}
            defaultActiveKeys={['impressions', 'clicks', 'avgGeo']}
            defaultRange="30d"
          />

          {/* Top Opportunities */}
          <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FiIcon name="sparkles" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white">
                Top opportunities
              </h2>
            </div>

            <div className="space-y-3 divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              <div className="pt-1">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    Ranking 4–15 with impressions — push to page one
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                    1
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/seo/search-console"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs font-mono text-[#2b0a14] dark:text-white hover:border-[#960d32]/50"
                  >
                    <span>/glossary/placeholder-meeting</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] font-semibold text-[10px]">
                      90
                    </span>
                  </Link>
                </div>
              </div>

              <div className="pt-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    High impressions but low CTR — rewrite title/description
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] tabular-nums">
                    2
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['/glossary/advance-payment', '/glossary/placeholder-meeting'].map((u) => (
                    <Link
                      key={u}
                      to="/seo/fixes"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs font-mono text-[#2b0a14] dark:text-white hover:border-[#960d32]/50"
                    >
                      <span>{u}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] font-semibold text-[10px]">
                        {u.includes('advance') ? 89 : 90}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    Weak or missing internal links
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                    23
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { u: '/snd/talk-about-meeticulous', s: 89 },
                    { u: '/diksha-karpe/courses/the-skill-katta', s: 85 },
                    { u: '/sakshim/membership', s: 89 },
                    { u: '/aastha-nikhare/courses/system-design', s: 89 },
                    { u: '/aastha-nikhare/membership', s: 89 },
                    { u: '/sakshim/ai-chatbot-training', s: 85 },
                  ].map((item) => (
                    <Link
                      key={item.u}
                      to="/seo/network"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs font-mono text-[#2b0a14] dark:text-white hover:border-[#960d32]/50"
                    >
                      <span>{item.u}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] font-semibold text-[10px]">
                        {item.s}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    Strong SEO but weak GEO readiness
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5] tabular-nums">
                    1
                  </span>
                </div>
                <Link
                  to="/seo/services"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs font-mono text-[#2b0a14] dark:text-white hover:border-[#960d32]/50"
                >
                  <span>/diksha-karpe/content-writer</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] font-semibold text-[10px]">
                    80
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* By Page Type */}
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white">
              By page type
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {SEO_PAGE_TYPE_COUNTS.map((item) => (
                <Link
                  key={item.type}
                  to={item.route}
                  className="group bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32]/50 p-4 transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-sm font-semibold text-[#2b0a14] dark:text-white group-hover:text-[#960d32] dark:group-hover:text-[#ff9fb0] transition-colors">
                      {item.type}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#8c716d] tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="text-[#6b524f] dark:text-[#b39a96]">
                      SEO{' '}
                      <span className="px-1.5 py-0.5 rounded font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]">
                        {item.seo}
                      </span>
                    </span>
                    <span className="text-[#6b524f] dark:text-[#b39a96]">
                      GEO{' '}
                      <span className="px-1.5 py-0.5 rounded font-semibold bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]">
                        {item.geo}
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── CATEGORY TABLES ── */}
      {activeCategoryMeta && (
        <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-[#ebdcd9] dark:border-[#4d202b]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <FiIcon
                name="search"
                size="xs"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8c716d]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search URL or title..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
              />
            </div>
            <span className="text-xs font-medium text-[#6b524f] dark:text-[#b39a96] tabular-nums">
              {activeCategoryMeta.totalLabel}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                <tr>
                  <th className="py-2.5 px-4">Page</th>
                  <th className="py-2.5 px-3">Idx</th>
                  <th className="py-2.5 px-3 cursor-pointer select-none" onClick={() => toggleSort('seo')}>
                    SEO {sortBy === 'seo' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th className="py-2.5 px-3 cursor-pointer select-none" onClick={() => toggleSort('geo')}>
                    GEO {sortBy === 'geo' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer select-none" onClick={() => toggleSort('clicks')}>
                    Clicks
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer select-none" onClick={() => toggleSort('impressions')}>
                    Impr.
                  </th>
                  <th className="py-2.5 px-3 text-right">CTR</th>
                  <th className="py-2.5 px-3 text-right">Rank</th>
                  <th className="py-2.5 px-3 text-right">Trend</th>
                  <th className="py-2.5 px-4 text-right">Iss.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {filteredPages.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openPageInspector(row)}
                    className="cursor-pointer hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 transition-colors"
                  >
                    <td className="py-3 px-4 max-w-[300px]">
                      <div className="font-semibold text-[#2b0a14] dark:text-white truncate">
                        {row.title}
                      </div>
                      <div className="text-[11px] font-mono text-[#8c716d] truncate mt-0.5">
                        {row.url}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]">
                        {row.indexed ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${SCORE_TONE(row.seo)}`}>
                        {row.seo}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${SCORE_TONE(row.geo)}`}>
                        {row.geo}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {row.clicks}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {row.impressions}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#6b524f] dark:text-[#d9c4c0]">
                      {row.ctr}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#6b524f] dark:text-[#d9c4c0]">
                      {row.rank}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#17603c] dark:text-[#4ade80]">
                      {row.trend}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {row.issues > 0 ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] font-semibold">
                          {row.issues}
                        </span>
                      ) : (
                        '0'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── LINK NETWORK (LIVE ANIMATED GRAPH) ── */}
      {section === 'network' && <LiveLinkNetwork />}

      {/* ── ISSUES ── */}
      {section === 'issues' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | 'P1' | 'P2' | 'P3')}
              className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none"
            >
              <option value="ALL">All severities</option>
              <option value="P1">P1 Critical</option>
              <option value="P2">P2 Warning</option>
              <option value="P3">P3 Info</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'ALL' | 'Onpage' | 'GEO' | 'Links' | 'Technical')
              }
              className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none"
            >
              <option value="ALL">All categories</option>
              <option value="Onpage">Onpage</option>
              <option value="GEO">GEO</option>
              <option value="Links">Links</option>
              <option value="Technical">Technical</option>
            </select>
          </div>

          <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                  <tr>
                    <th className="py-2.5 px-4">Severity</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4">Title</th>
                    <th className="py-2.5 px-4">URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold ${
                            issue.severity === 'P1'
                              ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                              : issue.severity === 'P2'
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#eaf2ff] dark:bg-[#162544] text-[#2563eb] dark:text-[#60a5fa]'
                          }`}
                        >
                          {issue.severity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#4d3634] dark:text-[#d9c4c0] font-medium">
                        {issue.category}
                      </td>
                      <td className="py-3 px-4 text-[#2b0a14] dark:text-white font-semibold">
                        {issue.title}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#8c716d]">
                        {issue.url}
                      </td>
                    </tr>
                  ))}
                  {filteredIssues.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-[#8c716d]">
                        No issues match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── FIXES ── */}
      {section === 'fixes' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] text-[10.5px] font-bold tracking-wide">
                DRY RUN
              </span>
              <span className="text-xs text-[#4d3634] dark:text-[#d9c4c0]">
                Proposals only — approving stages a fix; nothing publishes in this phase.
              </span>
            </div>
            <button
              type="button"
              onClick={handleGenerateProposals}
              className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7d0a29] text-white text-xs font-semibold shrink-0 transition-colors"
            >
              Generate proposals
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={fixStatusFilter}
              onChange={(e) => setFixStatusFilter(e.target.value as 'proposed' | 'approved' | 'rejected' | 'ALL')}
              className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none"
            >
              <option value="proposed">proposed</option>
              <option value="approved">approved</option>
              <option value="rejected">rejected</option>
              <option value="ALL">All statuses</option>
            </select>

            <select
              value={fixLevelFilter}
              onChange={(e) => setFixLevelFilter(e.target.value as 'ALL' | 'AUTO' | 'REVIEW' | 'DO_NOT')}
              className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none"
            >
              <option value="ALL">All levels</option>
              <option value="AUTO">AUTO</option>
              <option value="REVIEW">REVIEW</option>
              <option value="DO_NOT">DO_NOT</option>
            </select>

            <div className="flex items-center gap-2 text-[11px] font-mono ml-auto">
              <span className="px-2 py-1 rounded bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] font-semibold">
                AUTO: {proposals.filter((p) => p.level === 'AUTO').length}
              </span>
              <span className="px-2 py-1 rounded bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] font-semibold">
                REVIEW: {proposals.filter((p) => p.level === 'REVIEW').length}
              </span>
              <span className="px-2 py-1 rounded bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5] font-semibold">
                DO_NOT: {proposals.filter((p) => p.level === 'DO_NOT').length}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[740px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                  <tr>
                    <th className="py-2.5 px-4">Level</th>
                    <th className="py-2.5 px-4">Rule</th>
                    <th className="py-2.5 px-4">URL</th>
                    <th className="py-2.5 px-4">Target</th>
                    <th className="py-2.5 px-4">Evidence</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {filteredProposals.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10.5px] font-bold font-mono ${
                            p.level === 'AUTO'
                              ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]'
                              : p.level === 'REVIEW'
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                          }`}
                        >
                          {p.level}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#2b0a14] dark:text-white">
                        {p.rule}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#8c716d]">
                        {p.url}
                      </td>
                      <td className="py-3 px-4 text-[#2b0a14] dark:text-white">{p.target}</td>
                      <td className="py-3 px-4 text-[#6b524f] dark:text-[#d9c4c0]">{p.evidence}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        {p.status === 'proposed' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setProposals((prev) =>
                                  prev.map((x) => (x.id === p.id ? { ...x, status: 'approved' } : x))
                                );
                                showToast(`Staged fix for ${p.url}`, 'success');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] text-[11px] font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setProposals((prev) =>
                                  prev.map((x) => (x.id === p.id ? { ...x, status: 'rejected' } : x))
                                );
                                showToast(`Rejected proposal for ${p.url}`, 'info');
                              }}
                              className="px-2.5 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[#6b524f] dark:text-[#d9c4c0] text-[11px] font-medium"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] font-semibold capitalize text-[#6b524f] dark:text-[#b39a96]">
                            {p.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredProposals.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#8c716d]">
                        No proposals — run <strong className="text-[#2b0a14] dark:text-white">Generate proposals</strong> after a crawl.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── SEARCH CONSOLE ── */}
      {section === 'search-console' && (
        <div className="space-y-5">
          <AnalyticsExplorerChart
            title="Search Console Performance"
            subtitle="Use Run crawl + sync in the header to refresh live Search Console data"
            series={SEO_TREND_SERIES.slice(0, 2)}
            defaultActiveKeys={['impressions', 'clicks']}
            defaultRange="30d"
          />

          <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                  <tr>
                    <th className="py-2.5 px-4">URL</th>
                    <th className="py-2.5 px-4">Coverage</th>
                    <th className="py-2.5 px-4 text-right">Impressions</th>
                    <th className="py-2.5 px-4 text-right">Clicks</th>
                    <th className="py-2.5 px-4 text-right">Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {SEARCH_CONSOLE_ROWS.map((row) => (
                    <tr key={row.url} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                      <td className="py-3 px-4 font-mono text-[11px] text-[#2b0a14] dark:text-white">
                        {row.url}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]">
                          {row.coverage}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                        {row.impressions}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                        {row.clicks}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#6b524f] dark:text-[#d9c4c0]">
                        {row.position}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
