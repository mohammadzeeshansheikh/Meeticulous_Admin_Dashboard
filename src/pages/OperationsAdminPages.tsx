import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { useAdmin } from '../context/AdminContext';
import {
  GUEST_SEARCH_QUERIES,
  INITIAL_PROFESSION_SUGGESTIONS,
  INITIAL_PROFESSIONS,
  INITIAL_SEARCH_LISTINGS,
  ProfessionItem,
  ProfessionSuggestion,
  SearchListingItem,
} from '../data/adminModulesData';

// ── Shared Guest Search State Hook (module-level singleton for seamless tab switching) ──
type GuestSearchListener = () => void;
let sharedListings: SearchListingItem[] = [...INITIAL_SEARCH_LISTINGS];
const guestSearchListeners = new Set<GuestSearchListener>();
function updateSharedListings(updater: (prev: SearchListingItem[]) => SearchListingItem[]) {
  sharedListings = updater(sharedListings);
  guestSearchListeners.forEach((fn) => fn());
}

function useSharedSearchListings() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    guestSearchListeners.add(listener);
    return () => {
      guestSearchListeners.delete(listener);
    };
  }, []);
  return [sharedListings, updateSharedListings] as const;
}

// ── Operations -> Professions ──
export function ProfessionsPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [categories, setCategories] = useState<ProfessionItem[]>(INITIAL_PROFESSIONS);
  const [suggestions, setSuggestions] = useState<ProfessionSuggestion[]>(INITIAL_PROFESSION_SUGGESTIONS);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('');

  const totalHosts = useMemo(() => categories.reduce((sum, c) => sum + c.hosts, 0), [categories]);
  const topCategory = useMemo(
    () => categories.slice().sort((a, b) => b.hosts - a.hosts)[0],
    [categories]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const slug = `/${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    setCategories((prev) => [
      {
        id: `p-${Date.now()}`,
        name: clean,
        slug,
        group: newGroup.trim() || 'Technology & Product',
        status: 'Active',
        hosts: 0,
        services: 0,
        dateAdded: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
        suggestionsOn: true,
      },
      ...prev,
    ]);
    setNewName('');
    setNewGroup('');
    showToast(`Added profession "${clean}".`, 'success');
  };

  const approveSuggestion = (s: ProfessionSuggestion) => {
    setSuggestions((prev) => prev.filter((item) => item.id !== s.id));
    setCategories((prev) => [
      {
        id: `p-sug-${Date.now()}`,
        name: s.name,
        slug: s.slug,
        group: 'Community Suggested',
        status: 'Active',
        hosts: 1,
        services: 0,
        dateAdded: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
        suggestionsOn: true,
      },
      ...prev,
    ]);
    showToast(`Approved "${s.name}".`, 'success');
  };

  const rejectSuggestion = (s: ProfessionSuggestion) => {
    setSuggestions((prev) => prev.filter((item) => item.id !== s.id));
    showToast(`Rejected "${s.name}".`, 'info');
  };

  const groups = useMemo(
    () => Array.from(new Set(categories.map((c) => c.group))),
    [categories]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
          Industry Categories
        </h1>
        <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
          Switch categories on/off to control what hosts can pick at onboarding. Phased rollout: turn the next set Active when ready.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        <KpiStatCard
          label="Active categories"
          value={68 + categories.length}
          icon="tags"
          tone="brand"
          trend="Live"
          trendDirection="up"
          trendLabel="available in onboarding"
          infoText="Total profession categories currently active for host selection during onboarding."
          onClick={() =>
            openCardDetail({
              title: 'Active Industry Categories',
              subtitle: 'Onboarding taxonomy overview',
              icon: 'tags',
              metricValue: 68 + categories.length,
              metricCaption: `${suggestions.length} pending suggestions`,
              fields: [
                { label: 'Active Now', value: 68 + categories.length, tone: 'green' },
                { label: 'Pending Suggestions', value: suggestions.length, tone: 'brand' },
                { label: 'Host-linked Groups', value: groups.length, tone: 'mono' },
              ],
            })
          }
        />
        <KpiStatCard
          label="Hosts categorised"
          value={totalHosts}
          icon="users"
          tone="blue"
          trend="Mapped"
          trendDirection="up"
          trendLabel="with primary profession"
          infoText="Count of hosts assigned to at least one active profession category."
          onClick={() =>
            openCardDetail({
              title: 'Hosts Categorised',
              subtitle: 'Distribution by profession',
              icon: 'users',
              metricValue: totalHosts,
              chartData: categories.slice(0, 5).map((c) => ({ name: c.name, value: Math.max(1, c.hosts) })),
              fields: categories.slice(0, 5).map((c) => ({ label: c.name, value: c.hosts, tone: 'mono' as const })),
            })
          }
        />
        <KpiStatCard
          label="Top category"
          value={topCategory?.name ?? '—'}
          icon="award"
          tone="green"
          trend={`${topCategory?.hosts ?? 0} hosts`}
          trendDirection="up"
          trendLabel={`· ${topCategory?.services ?? 0} services`}
          infoText="Profession category with the highest number of registered hosts and active listings."
        />
      </div>

      {/* Add Category Bar */}
      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          className="h-9 flex-1 min-w-0 px-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
        />
        <input
          type="text"
          value={newGroup}
          onChange={(e) => setNewGroup(e.target.value)}
          placeholder="Group (e.g. Technology & Product)"
          className="h-9 flex-1 min-w-0 px-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
        />
        <button
          type="submit"
          className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          <FiIcon name="plus" size="xs" />
          <span>Add</span>
        </button>
      </form>

      {/* Pending Suggestions */}
      {suggestions.length > 0 && (
        <section className="rounded-2xl border border-[#f5d0a9] dark:border-[#6e4618] bg-[#fff8ef] dark:bg-[#2a1b08] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#9a550d] dark:text-[#fbbf24]">
            <FiIcon name="clock" size="xs" />
            <span>Pending suggestions ({suggestions.length})</span>
          </div>
          <div className="divide-y divide-[#f5e1c8] dark:divide-[#4f3210]">
            {suggestions.map((s) => (
              <div key={s.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-sm text-[#2b0a14] dark:text-white">
                    {s.name}
                  </span>
                  <span className="ml-2 font-mono text-xs text-[#8c716d] dark:text-[#d9c4c0]">
                    {s.slug}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => approveSuggestion(s)}
                    className="h-8 px-3 rounded-lg bg-[#17603c] hover:bg-[#114a2e] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <FiIcon name="check" size="xs" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectSuggestion(s)}
                    className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#b42318]"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Table */}
      <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                <th className="py-3 px-4 text-left font-semibold">Category Name</th>
                <th className="py-3 px-3 text-left font-semibold">Status</th>
                <th className="py-3 px-3 text-right font-semibold">Registered Hosts</th>
                <th className="py-3 px-3 text-right font-semibold">Active Services</th>
                <th className="py-3 px-3 text-left font-semibold">Date Added</th>
                <th className="py-3 px-3 text-center font-semibold">Host Suggestions</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#2b0a14] dark:text-white">{cat.name}</div>
                    <div className="font-mono text-[10.5px] text-[#8c716d] dark:text-[#9c8480]">
                      {cat.slug} · {cat.group}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      aria-label={`Status for ${cat.name}`}
                      value={cat.status}
                      onChange={(e) => {
                        const status = e.target.value as 'Active' | 'Paused';
                        setCategories((prev) =>
                          prev.map((c) => (c.id === cat.id ? { ...c, status } : c))
                        );
                        showToast(`${cat.name} set to ${status}.`, 'info');
                      }}
                      className="h-7 px-2 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#2b0a14] dark:text-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Paused">Paused</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                    {cat.hosts}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                    {cat.services}
                  </td>
                  <td className="py-3 px-3 text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap">
                    {cat.dateAdded}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCategories((prev) =>
                          prev.map((c) =>
                            c.id === cat.id ? { ...c, suggestionsOn: !c.suggestionsOn } : c
                          )
                        );
                      }}
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border transition-colors ${
                        cat.suggestionsOn
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] border-[#b7e1c7] dark:border-[#24593a] text-[#17603c] dark:text-[#4ade80]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] border-[#ebdcd9] dark:border-[#4d202b] text-[#6b524f] dark:text-[#b39a96]'
                      }`}
                    >
                      {cat.suggestionsOn ? 'On' : 'Off'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${cat.name}`}
                      onClick={() => {
                        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                        showToast(`Removed "${cat.name}".`, 'warning');
                      }}
                      className="p-1.5 rounded-lg text-[#8c716d] hover:text-[#b42318] hover:bg-[#fde8e6] dark:hover:bg-[#3f1412] transition-colors"
                    >
                      <FiIcon name="trash" size="xs" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Operations -> Guest Search (6 Sub-Views) ──
export type GuestSearchSection = 'overview' | 'queries' | 'listings' | 'try' | 'pins' | 'hidden';

const SEARCH_TABS: { id: GuestSearchSection; label: string; to: string }[] = [
  { id: 'overview', label: 'Overview', to: '/operations/search' },
  { id: 'queries', label: 'Searches', to: '/operations/search/queries' },
  { id: 'listings', label: 'Listings', to: '/operations/search/listings' },
  { id: 'try', label: 'Try a Search', to: '/operations/search/try' },
  { id: 'pins', label: 'Pins', to: '/operations/search/pins' },
  { id: 'hidden', label: 'Hidden', to: '/operations/search/hidden' },
];

export function GuestSearchPage({ section }: { section: GuestSearchSection }) {
  const { showToast, openCardDetail } = useAdmin();
  const [listings, setListings] = useSharedSearchListings();
  const [queryFilter, setQueryFilter] = useState<'All' | 'No match'>('All');
  const [listingFilter, setListingFilter] = useState<'All' | SearchListingItem['state']>('All');
  const [listingQuery, setListingQuery] = useState('');

  // Try a search sandbox state
  const [tryText, setTryText] = useState('resume review in Nagpur');
  const [tryCity, setTryCity] = useState('Any city');
  const [tryMode, setTryMode] = useState('Anywhere');
  const [tryPrice, setTryPrice] = useState('Any price');
  const [tryExecuted, setTryExecuted] = useState(true);

  const pinnedListings = listings.filter((l) => l.state === 'Pinned');
  const hiddenListings = listings.filter((l) => l.state === 'Hidden');
  const inSearchCount = listings.filter((l) => l.state === 'In search' || l.state === 'Pinned').length;
  const notFoundCount = listings.filter((l) => l.state === 'Cannot be found').length;

  const filteredQueries = useMemo(
    () =>
      GUEST_SEARCH_QUERIES.filter((q) =>
        queryFilter === 'No match' ? q.noMatch : true
      ),
    [queryFilter]
  );

  const filteredListings = useMemo(() => {
    const q = listingQuery.trim().toLowerCase();
    return listings.filter((l) => {
      if (listingFilter !== 'All' && l.state !== listingFilter) return false;
      if (!q) return true;
      return l.title.toLowerCase().includes(q) || l.host.toLowerCase().includes(q);
    });
  }, [listings, listingFilter, listingQuery]);

  const tryResults = useMemo(() => {
    if (!tryExecuted) return [];
    const tokens = tryText
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1 && t !== 'in');
    return listings
      .filter((l) => l.state !== 'Hidden')
      .filter((l) => (tryCity === 'Any city' ? true : l.city === tryCity))
      .filter((l) => (tryMode === 'Anywhere' ? true : l.mode === tryMode || l.mode === 'Both'))
      .filter((l) => {
        if (tryPrice === 'Free') return l.price === 0;
        if (tryPrice === 'Under ₹1,000') return l.price < 1000;
        if (tryPrice === '₹1,000+') return l.price >= 1000;
        return true;
      })
      .map((l) => {
        const hay = `${l.title} ${l.host} ${l.city}`.toLowerCase();
        const matches = tokens.filter((t) => hay.includes(t));
        const matchPts = tokens.length > 0 ? Math.round((matches.length / tokens.length) * 75) : 40;
        const total = matchPts + l.trustScore;
        return { ...l, matchPts, total, matchedTokens: matches };
      })
      .sort((a, b) => b.total - a.total);
  }, [listings, tryText, tryCity, tryMode, tryPrice, tryExecuted]);

  const togglePin = (item: SearchListingItem) => {
    const nextState: SearchListingItem['state'] = item.state === 'Pinned' ? 'In search' : 'Pinned';
    setListings((prev) => prev.map((l) => (l.id === item.id ? { ...l, state: nextState } : l)));
    showToast(
      nextState === 'Pinned' ? `Pinned "${item.title}" to top of search.` : `Unpinned "${item.title}".`,
      'success'
    );
  };

  const toggleHide = (item: SearchListingItem) => {
    const nextState: SearchListingItem['state'] = item.state === 'Hidden' ? 'In search' : 'Hidden';
    setListings((prev) => prev.map((l) => (l.id === item.id ? { ...l, state: nextState } : l)));
    showToast(
      nextState === 'Hidden' ? `Hidden "${item.title}" from Explore.` : `Restored "${item.title}" to search.`,
      nextState === 'Hidden' ? 'warning' : 'success'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Guest search
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            What guests search for, see and open on the Explore results pages. Your team's own browsing is left out.
          </p>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-xl border border-[#ebdcd9] dark:border-[#3d1722] gap-0.5 text-xs font-medium">
        {SEARCH_TABS.map((t) => (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            <KpiStatCard
              label="Searches"
              value={89}
              icon="search"
              tone="brand"
              trend="30d"
              trendDirection="up"
              trendLabel="busiest day: 74"
              infoText="Total guest searches recorded on Explore across the selected period."
              onClick={() =>
                openCardDetail({
                  title: 'Guest Searches',
                  subtitle: 'Explore query activity',
                  icon: 'search',
                  metricValue: 89,
                  metricCaption: '81% returned matches · 19% no match',
                  chartData: [
                    { name: 'Matched', value: 72, color: '#16a34a' },
                    { name: 'No match', value: 17, color: '#b42318' },
                  ],
                  fields: [
                    { label: 'Total Searches', value: 89, tone: 'mono' },
                    { label: 'With Match', value: 72, tone: 'green' },
                    { label: 'No Match', value: 17, tone: 'danger' },
                    { label: 'Busiest Day', value: 74, tone: 'brand' },
                  ],
                })
              }
            />
            <KpiStatCard
              label="Searches with no match"
              value="19%"
              icon="triangle-warning"
              tone="amber"
              trend="17 queries"
              trendDirection="down"
              trendLabel="missing listings"
              infoText="Share of searches where no matching service, product, or host existed."
            />
            <KpiStatCard
              label="Searches led to a click"
              value="3%"
              icon="chart-line-up"
              tone="blue"
              trend="CTR"
              trendDirection="neutral"
              trendLabel="result card opens"
              infoText="Percentage of search sessions where the guest opened a result card."
            />
            <KpiStatCard
              label="Cards seen / opened"
              value="432 / 13"
              icon="calendar"
              tone="green"
              trend="3.0%"
              trendDirection="up"
              trendLabel="open rate"
              infoText="Total listing impressions shown vs cards clicked by guests."
            />
          </div>

          <AnalyticsExplorerChart
            title="Searches per day"
            subtitle="Explore query volume, matched searches, and card opens"
            series={[
              {
                key: 'searches',
                label: 'Searches',
                color: '#960d32',
                unit: 'count',
                values: {
                  '7d': [0, 1, 2, 0, 4, 74, 8],
                  '30d': [0, 0, 1, 2, 0, 4, 74, 8],
                  '90d': [0, 0, 1, 2, 3, 5, 74, 8],
                  mtd: [0, 0, 1, 2, 0, 4, 74, 8],
                },
              },
              {
                key: 'opened',
                label: 'Cards Opened',
                color: '#0284c7',
                unit: 'count',
                values: {
                  '7d': [0, 0, 1, 0, 1, 9, 2],
                  '30d': [0, 0, 0, 1, 0, 1, 9, 2],
                  '90d': [0, 0, 0, 1, 1, 2, 9, 2],
                  mtd: [0, 0, 0, 1, 0, 1, 9, 2],
                },
              },
              {
                key: 'noMatch',
                label: 'No Match',
                color: '#ea580c',
                unit: 'count',
                values: {
                  '7d': [0, 0, 0, 0, 1, 14, 2],
                  '30d': [0, 0, 0, 0, 0, 1, 14, 2],
                  '90d': [0, 0, 0, 0, 1, 2, 14, 2],
                  mtd: [0, 0, 0, 0, 0, 1, 14, 2],
                },
              },
            ]}
          />

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#3f1823] flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Top searches
              </h2>
              <Link
                to="/operations/search/queries"
                className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline"
              >
                See all searches
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#f0e5e2] dark:border-[#3a121f] text-[#6b524f] dark:text-[#b39a96]">
                    <th className="py-2.5 px-5 text-left font-semibold">Search</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Times</th>
                    <th className="py-2.5 px-5 text-right font-semibold">Led to a click</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#32111c]">
                  {GUEST_SEARCH_QUERIES.slice(0, 5).map((q) => (
                    <tr key={q.query} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-2.5 px-5 font-semibold text-[#2b0a14] dark:text-white">
                        {q.query}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                        {q.times}
                      </td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#6b524f] dark:text-[#b39a96]">
                        {q.ctrPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'queries' && (
        <div className="space-y-4">
          <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg border border-[#ebdcd9] dark:border-[#3d1722] text-xs font-medium">
            {(['All', 'No match'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setQueryFilter(f)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  queryFilter === f
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold">Search</th>
                    <th className="py-3 px-3 text-right font-semibold">Times</th>
                    <th className="py-3 px-3 text-left font-semibold">Last answer</th>
                    <th className="py-3 px-3 text-right font-semibold">Led to a click</th>
                    <th className="py-3 px-4 text-right font-semibold">Last searched</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {filteredQueries.map((q) => (
                    <tr key={q.query} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-3 px-4 font-semibold text-[#2b0a14] dark:text-white">
                        {q.query}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                        {q.times}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            q.noMatch
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                          }`}
                        >
                          {q.lastAnswer}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#6b524f] dark:text-[#b39a96]">
                        {q.ctrPct}%
                      </td>
                      <td className="py-3 px-4 text-right text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap">
                        {q.lastSearched}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg border border-[#ebdcd9] dark:border-[#3d1722] text-[11.5px] font-medium">
              {([
                { id: 'All', label: `All ${listings.length}` },
                { id: 'In search', label: `In search ${inSearchCount}` },
                { id: 'Pinned', label: `Pinned ${pinnedListings.length}` },
                { id: 'Hidden', label: `Hidden ${hiddenListings.length}` },
                { id: 'Cannot be found', label: `Cannot be found ${notFoundCount}` },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setListingFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                    listingFilter === tab.id
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={listingQuery}
              onChange={(e) => setListingQuery(e.target.value)}
              placeholder="Find a listing or host"
              className="h-9 w-full sm:w-64 px-3 rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
          </div>

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-3 px-4 text-left font-semibold w-12">Place</th>
                    <th className="py-3 px-3 text-left font-semibold">Listing</th>
                    <th className="py-3 px-3 text-right font-semibold">Score</th>
                    <th className="py-3 px-3 text-left font-semibold">State</th>
                    <th className="py-3 px-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {filteredListings.map((l, idx) => (
                    <tr key={l.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                      <td className="py-3 px-4 font-mono tabular-nums text-[#8c716d]">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#2b0a14] dark:text-white">{l.title}</div>
                        <div className="text-[11px] text-[#8c716d] dark:text-[#9c8480]">{l.host}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#2b0a14] dark:text-white">
                        {l.score.toFixed(1)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            l.state === 'Pinned'
                              ? 'bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]'
                              : l.state === 'Hidden' || l.state === 'Cannot be found'
                              ? 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#b39a96]'
                              : 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]'
                          }`}
                        >
                          {l.state}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {l.canPin && l.state !== 'Hidden' && (
                            <button
                              type="button"
                              onClick={() => togglePin(l)}
                              className="px-2.5 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] text-[11px] font-semibold text-[#4d3634] dark:text-[#d9c4c0] inline-flex items-center gap-1"
                            >
                              <FiIcon name="bookmark" size="xs" />
                              <span>{l.state === 'Pinned' ? 'Unpin' : 'Pin'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleHide(l)}
                            className="px-2.5 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#b42318] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] inline-flex items-center gap-1"
                          >
                            <FiIcon name="eye" size="xs" />
                            <span>{l.state === 'Hidden' ? 'Restore' : 'Hide'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === 'try' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTryExecuted(true);
            }}
            className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
          >
            <input
              type="text"
              value={tryText}
              onChange={(e) => setTryText(e.target.value)}
              placeholder="resume review in Nagpur"
              className="md:col-span-5 h-9 px-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
            <select
              value={tryCity}
              onChange={(e) => setTryCity(e.target.value)}
              className="md:col-span-2 h-9 px-2.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>Any city</option>
              <option>Nagpur</option>
              <option>Pune</option>
              <option>Mumbai</option>
            </select>
            <select
              value={tryMode}
              onChange={(e) => setTryMode(e.target.value)}
              className="md:col-span-2 h-9 px-2.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>Anywhere</option>
              <option>Online</option>
              <option>Offline</option>
            </select>
            <select
              value={tryPrice}
              onChange={(e) => setTryPrice(e.target.value)}
              className="md:col-span-2 h-9 px-2.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>Any price</option>
              <option>Free</option>
              <option>Under ₹1,000</option>
              <option>₹1,000+</option>
            </select>
            <button
              type="submit"
              className="md:col-span-1 h-9 px-3 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
            >
              <FiIcon name="search" size="xs" />
              <span>Search</span>
            </button>
          </form>

          <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl divide-y divide-[#f0e5e2] dark:divide-[#3a121f] overflow-hidden">
            {tryResults.map((r, i) => (
              <div key={r.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#8c716d]">#{i + 1}</span>
                    <span className="font-semibold text-sm text-[#2b0a14] dark:text-white">
                      {r.title}
                    </span>
                  </div>
                  <div className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
                    {r.host} · {r.city} · {r.mode} · {r.price === 0 ? 'Free' : `₹${r.price}`}
                  </div>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Match {r.matchPts}/75</span>
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Trust {r.trustScore}/25</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] font-bold">
                    {r.total} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'pins' && (
        <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-6">
          {pinnedListings.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <div className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Nothing is pinned
              </div>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
                Pin a listing from the Listings page to put it first for a search.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
              {pinnedListings.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#2b0a14] dark:text-white">{l.title}</div>
                    <div className="text-xs text-[#8c716d]">{l.host}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePin(l)}
                    className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0]"
                  >
                    Unpin
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'hidden' && (
        <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-6">
          {hiddenListings.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <div className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                Nothing is hidden
              </div>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
                Hide a listing from the Listings page to take it out of search.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
              {hiddenListings.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#2b0a14] dark:text-white">{l.title}</div>
                    <div className="text-xs text-[#8c716d]">{l.host}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleHide(l)}
                    className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#17603c] dark:text-[#4ade80]"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
