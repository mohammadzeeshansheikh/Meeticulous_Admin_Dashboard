import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';

export function PeopleHostsPage({
  mode,
}: {
  mode: 'all' | 'pending' | 'active' | 'suspended';
}) {
  const navigate = useNavigate();
  const { hosts, unverifiedHostsCount, verifyHost, inspectHost, exportDashboardCsv } = useAdmin();
  const [search, setSearch] = useState('');

  const titles = {
    all: 'All Hosts',
    pending: 'Unverified Hosts',
    active: 'Active Hosts',
    suspended: 'Suspended Hosts',
  };

  const verifiedCount = hosts.filter((h) => h.verified).length;
  const proCount = hosts.filter((h) => h.plan === 'PRO').length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hosts.filter((h) => {
      if (mode === 'pending' && h.verified) return false;
      if (mode === 'active' && !h.verified) return false;
      if (mode === 'suspended') return false;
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
  }, [hosts, mode, search]);

  const pagination = usePagination(filtered, 5, `${mode}|${search}`);
  const displayed = pagination.pageItems;

  const tabs = [
    { key: 'all' as const, label: 'All', count: hosts.length, path: '/people/hosts/all' },
    { key: 'active' as const, label: 'Active', count: verifiedCount, path: '/people/hosts/active' },
    {
      key: 'pending' as const,
      label: 'Unverified',
      count: unverifiedHostsCount,
      path: '/people/hosts/pending',
    },
    { key: 'suspended' as const, label: 'Suspended', count: 5, path: '/people/hosts/suspended' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            {titles[mode]}
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            Directory and KYC status across {hosts.length} creator accounts.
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

      {/* 4-Card Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Hosts"
          value={hosts.length}
          icon="users"
          tone="blue"
          trend={`${proCount} Pro`}
          trendDirection="up"
          trendLabel={`· ${hosts.length - proCount} Starter`}
          sparkline="wave"
        />
        <KpiStatCard
          label="Active Verified"
          value={verifiedCount}
          icon="user-check"
          tone="green"
          trend="100%"
          trendDirection="up"
          trendLabel="payouts unlocked"
          sparkline="up"
        />
        <KpiStatCard
          label="Pending KYC"
          value={unverifiedHostsCount}
          icon="clock"
          tone={unverifiedHostsCount > 0 ? 'brand' : 'green'}
          trend={unverifiedHostsCount > 0 ? `${unverifiedHostsCount} waiting` : 'All clear'}
          trendDirection={unverifiedHostsCount > 0 ? 'down' : 'up'}
          trendLabel="verification queue"
          sparkline={unverifiedHostsCount > 0 ? 'dip' : 'steady'}
        />
        <KpiStatCard
          label="Suspended"
          value={0}
          icon="shield-exclamation"
          tone="neutral"
          trend="0 holds"
          trendDirection="neutral"
          trendLabel="all accounts healthy"
          sparkline="flat"
        />
      </div>

      {/* Toolbar: Search + Segmented Status Filter */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, handle, or email..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Host segments"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={mode === tab.key}
              onClick={() => navigate(tab.path)}
              className={`px-3 py-1.5 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                mode === tab.key
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[10px] opacity-75 tabular-nums">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Hosts Directory */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {filtered.length === 0 ? (
          mode === 'suspended' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <tr>
                    <th className="px-5 py-2.5">Host</th>
                    <th className="px-5 py-2.5">Handle</th>
                    <th className="px-5 py-2.5">Reason</th>
                    <th className="px-5 py-2.5">Status</th>
                    <th className="px-5 py-2.5">Suspended On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {[
                    { name: 'Ritesh Sawant', email: 'ritesh.s@example.com', handle: '@ritesh-s', reason: 'Repeated no-shows (3 sessions)', date: '18 Dec 2026' },
                    { name: 'Nikhil Arora', email: 'nikhil.a@example.com', handle: '@nikhil-arora', reason: 'Chargeback review hold', date: '15 Dec 2026' },
                    { name: 'Pooja Iyer', email: 'pooja.i@example.com', handle: '@pooja-iyer', reason: 'Unverified bank mismatch', date: '12 Dec 2026' },
                    { name: 'Manish Tiwari', email: 'manish.t@example.com', handle: '@manish-t', reason: 'Policy violation — off-platform links', date: '09 Dec 2026' },
                    { name: 'Komal Bhat', email: 'komal.b@example.com', handle: '@komal-bhat', reason: 'Self-paused pending re-verification', date: '04 Dec 2026' },
                  ].map((s) => (
                    <tr key={s.handle} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-[#2b0a14] dark:text-white">{s.name}</div>
                        <div className="text-[11px] text-[#8c716d]">{s.email}</div>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#d9c4c0]">{s.handle}</td>
                      <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{s.reason}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]">
                          Suspended
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{s.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 px-4 text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center mb-2">
                <FiIcon name="users" size="lg" />
              </div>
              <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
                {titles[mode]}
              </div>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
                No hosts match this filter.
              </p>
              {mode !== 'all' && (
                <button
                  type="button"
                  onClick={() => navigate('/people/hosts/all')}
                  className="mt-2 h-8 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0]"
                >
                  View All Hosts
                </button>
              )}
            </div>
          )
        ) : (
          <>
            <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {displayed.map((h) => (
                <div
                  key={h.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => inspectHost(h.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      inspectHost(h.id);
                    }
                  }}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {h.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                        {h.name}
                      </div>
                      <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                        {h.handle} · {h.plan} · {h.joinedDate}
                      </div>
                    </div>
                  </div>
                  {h.verified ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] shrink-0">
                      Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        verifyHost(h.id);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#960d32] text-white text-[11px] font-semibold shrink-0"
                    >
                      Verify
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <tr>
                    <th className="px-5 py-2.5">Host</th>
                    <th className="px-5 py-2.5">Handle</th>
                    <th className="px-5 py-2.5">Plan</th>
                    <th className="px-5 py-2.5 text-right">Services</th>
                    <th className="px-5 py-2.5">Status</th>
                    <th className="px-5 py-2.5">Joined</th>
                    <th className="px-5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {displayed.map((h) => (
                    <tr
                      key={h.id}
                      tabIndex={0}
                      onClick={() => inspectHost(h.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          inspectHost(h.id);
                        }
                      }}
                      className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {h.name.charAt(0)}
                          </span>
                          <div>
                            <div className="font-semibold text-[#2b0a14] dark:text-white">{h.name}</div>
                            <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">{h.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#d9c4c0]">
                        {h.handle}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            h.plan === 'PRO'
                              ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                              : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                          }`}
                        >
                          {h.plan}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-right tabular-nums text-[#2b0a14] dark:text-white">
                        {h.servicesCount}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            h.verified
                              ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                              : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                          }`}
                        >
                          {h.verified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums whitespace-nowrap">
                        {h.joinedDate}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap space-x-2">
                        {!h.verified && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              verifyHost(h.id);
                            }}
                            className="px-2.5 py-1 rounded-md bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-medium transition-colors"
                          >
                            Verify KYC
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            inspectHost(h.id);
                          }}
                          className="px-2.5 py-1 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32]"
                        >
                          Manage
                        </button>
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
              itemLabel="hosts"
            />
          </>
        )}
      </section>
    </div>
  );
}

const VERIFIED_KYC_ROWS = [
  { name: 'Diksha Karpe', email: 'dikshakarpe45@gmail.com', phone: 'XXXXXX8416', submitted: '16 Dec 2026', status: 'approved' },
  { name: 'Aastha Nikhare', email: 'nikhareaastha@gmail.com', phone: 'XXXXXX4998', submitted: '16 Dec 2026', status: 'approved' },
  { name: 'Shubham Datarkar', email: 'sndatarkar@gmail.com', phone: 'XXXXXX8344', submitted: '15 Dec 2026', status: 'approved' },
  { name: 'Shruti Hinge', email: 'hingeshruti1@gmail.com', phone: 'XXXXXX7647', submitted: '15 Dec 2026', status: 'approved' },
  { name: 'Mohammad zeeshan sheikh', email: 'mohammadzeeshansheikh0@gmail.com', phone: 'XXXXXX3459', submitted: '14 Dec 2026', status: 'approved' },
];

export function PeopleKycPage({ mode }: { mode: 'queue' | 'approved' | 'rejected' }) {
  const navigate = useNavigate();
  const { showToast, setDrawer, openCardDetail } = useAdmin();
  const [search, setSearch] = useState('');
  const approvedFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VERIFIED_KYC_ROWS.filter(
      (r) => !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
    );
  }, [search]);
  const approvedPagination = usePagination(approvedFiltered, 5, search);

  const kycNav = (
    <div
      role="tablist"
      aria-label="KYC sections"
      className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
    >
      {[
        { key: 'queue' as const, label: 'Queue (0)', path: '/people/kyc/queue' },
        { key: 'approved' as const, label: 'Approved (5)', path: '/people/kyc/approved' },
        { key: 'rejected' as const, label: 'Rejected (0)', path: '/people/kyc/rejected' },
      ].map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={mode === t.key}
          onClick={() => navigate(t.path)}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
            mode === t.key
              ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
              : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  if (mode === 'approved') {
    const filtered = approvedPagination.pageItems;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white">
              Verified KYC
            </h1>
            <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
              Identity verification management · 5 approved hosts
            </p>
          </div>
          {kycNav}
        </div>

        <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3">
          <div className="relative max-w-md">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search verified submissions..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
            />
          </div>
        </div>

        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <tr>
                  <th className="px-5 py-2.5">Name</th>
                  <th className="px-5 py-2.5">Email</th>
                  <th className="px-5 py-2.5">Phone</th>
                  <th className="px-5 py-2.5">Submitted</th>
                  <th className="px-5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {filtered.map((row) => (
                  <tr
                    key={row.email}
                    tabIndex={0}
                    onClick={() =>
                      openCardDetail({
                        title: row.name,
                        subtitle: `KYC Approved · ${row.email}`,
                        badge: 'Approved',
                        badgeTone: 'green',
                        icon: 'badge-check',
                        description: 'Host identity and payout verification have been approved. Live listings and payouts are enabled.',
                        fields: [
                          { label: 'Full Name', value: row.name, tone: 'default' },
                          { label: 'Email', value: row.email, tone: 'default' },
                          { label: 'Phone Verified', value: row.phone, tone: 'mono' },
                          { label: 'Submitted On', value: row.submitted, tone: 'mono' },
                          { label: 'KYC Status', value: 'Approved', tone: 'green' },
                          { label: 'Payouts', value: 'Enabled', tone: 'green' },
                        ],
                        bullets: [
                          'Identity documents matched account holder details.',
                          'Host is cleared to accept bookings and receive scheduled Razorpay payouts.',
                        ],
                        actionLabel: 'Back to KYC Queue',
                        actionPath: '/people/kyc/queue',
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openCardDetail({
                          title: row.name,
                          subtitle: `KYC Approved · ${row.email}`,
                          badge: 'Approved',
                          badgeTone: 'green',
                          icon: 'badge-check',
                          description: 'Host identity and payout verification have been approved. Live listings and payouts are enabled.',
                          fields: [
                            { label: 'Full Name', value: row.name, tone: 'default' },
                            { label: 'Email', value: row.email, tone: 'default' },
                            { label: 'Phone Verified', value: row.phone, tone: 'mono' },
                            { label: 'Submitted On', value: row.submitted, tone: 'mono' },
                            { label: 'KYC Status', value: 'Approved', tone: 'green' },
                            { label: 'Payouts', value: 'Enabled', tone: 'green' },
                          ],
                          bullets: [
                            'Identity documents matched account holder details.',
                            'Host is cleared to accept bookings and receive scheduled Razorpay payouts.',
                          ],
                          actionLabel: 'Back to KYC Queue',
                          actionPath: '/people/kyc/queue',
                        });
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">
                      {row.name}
                    </td>
                    <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{row.email}</td>
                    <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">
                      {row.phone}
                    </td>
                    <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                      {row.submitted}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={approvedPagination.page}
            pageSize={approvedPagination.pageSize}
            totalItems={approvedPagination.totalItems}
            totalPages={approvedPagination.totalPages}
            onPageChange={approvedPagination.setPage}
            onPageSizeChange={approvedPagination.setPageSize}
            itemLabel="records"
          />
        </section>
      </div>
    );
  }

  if (mode === 'rejected') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white">
              Rejected KYC
            </h1>
            <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
              Identity verification management
            </p>
          </div>
          {kycNav}
        </div>

        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <tr>
                  <th className="px-5 py-2.5">Host</th>
                  <th className="px-5 py-2.5">Document</th>
                  <th className="px-5 py-2.5">Rejection Reason</th>
                  <th className="px-5 py-2.5">Reviewed</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {[
                  { name: 'Yashwant Rao', email: 'yashwant.r@example.com', doc: 'PAN Card', reason: 'Name mismatch against bank holder', reviewed: '20 Dec 2026' },
                  { name: 'Kritika Jain', email: 'kritika.j@example.com', doc: 'Aadhaar Front', reason: 'Blurry image — edges cropped', reviewed: '18 Dec 2026' },
                  { name: 'Sameer Khan', email: 'sameer.k@example.com', doc: 'Cancelled Cheque', reason: 'IFSC code unreadable', reviewed: '15 Dec 2026' },
                  { name: 'Bhavna Nair', email: 'bhavna.n@example.com', doc: 'PAN Card', reason: 'Expired/incorrect document uploaded', reviewed: '11 Dec 2026' },
                  { name: 'Harshvardhan Gill', email: 'harsh.g@example.com', doc: 'GST Certificate', reason: 'GSTIN status inactive on portal', reviewed: '07 Dec 2026' },
                ].map((r) => (
                  <tr key={r.email} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#2b0a14] dark:text-white">{r.name}</div>
                      <div className="text-[11px] text-[#8c716d]">{r.email}</div>
                    </td>
                    <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{r.doc}</td>
                    <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{r.reason}</td>
                    <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{r.reviewed}</td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]">
                        Rejected
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            KYC Operations
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Identity verification command centre
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {kycNav}
          <button
            type="button"
            onClick={() => showToast('KYC alerts synced — 5 verified records')}
            className="h-9 px-3.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#2b0a14] dark:text-white inline-flex items-center gap-2"
          >
            <span>Alerts</span>
            <span className="px-1.5 py-0.5 rounded bg-[#960d32] text-white text-[10px] font-mono tabular-nums">
              5
            </span>
          </button>
        </div>
      </div>

      {/* 4 Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Pending"
          value={0}
          icon="clock"
          tone="brand"
          trend="0 waiting"
          trendDirection="neutral"
          trendLabel="queue clear"
          sparkline="flat"
        />
        <KpiStatCard
          label="Verified"
          value={5}
          icon="check-circle"
          tone="green"
          trend="100%"
          trendDirection="up"
          trendLabel="approved rate"
          sparkline="up"
        />
        <KpiStatCard
          label="Rejected"
          value={0}
          icon="cross-circle"
          tone="danger"
          trend="0%"
          trendDirection="neutral"
          trendLabel="no rejections"
          sparkline="flat"
        />
        <KpiStatCard
          label="Total Reviewed"
          value={5}
          icon="user-check"
          tone="blue"
          trend="Avg 7h 34m"
          trendDirection="up"
          trendLabel="vs 24h goal"
          sparkline="climb"
        />
      </div>

      {/* SLA Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Avg time to decision',
            value: '7h 34m',
            note: 'Target ≤ 24h',
            icon: 'clock',
            badge: 'Within SLA',
            badgeTone: 'green' as const,
            description: 'Typical time from when a host sends their details to when we review them.',
            fields: [
              { label: 'Current Average', value: '7h 34m', tone: 'green' as const },
              { label: 'Target Time', value: '≤ 24h', tone: 'mono' as const },
              { label: 'Time Left', value: '16h 26m', tone: 'default' as const },
              { label: 'Reviewed Sample', value: '5 hosts', tone: 'mono' as const },
            ],
            bullets: [
              'All 5 requests were reviewed well within our 24-hour goal.',
              'Automatic checks verify basic document details before team review.',
            ],
          },
          {
            label: 'Oldest pending',
            value: '0m',
            note: 'Queue empty',
            icon: 'calendar-clock',
            badge: 'Clear',
            badgeTone: 'green' as const,
            description: 'Age of the longest-waiting host verification request currently in the KYC queue.',
            fields: [
              { label: 'Oldest Wait Time', value: '0m', tone: 'green' as const },
              { label: 'Pending Requests', value: 0, tone: 'mono' as const },
              { label: 'Queue State', value: 'All caught up', tone: 'default' as const },
              { label: 'Escalation Threshold', value: '18h', tone: 'mono' as const },
            ],
            bullets: [
              'No unverified KYC submissions are currently awaiting review.',
              'Hosts can immediately receive payouts once approved.',
            ],
          },
          {
            label: 'Approval rate',
            value: '100%',
            note: '5 of 5 approved',
            icon: 'check-circle',
            badge: 'Healthy',
            badgeTone: 'green' as const,
            description: 'Share of reviewed KYC submissions that met verification standards and passed approval.',
            fields: [
              { label: 'Approval Rate', value: '100%', tone: 'green' as const },
              { label: 'Approved Hosts', value: 5, tone: 'mono' as const },
              { label: 'Rejected Hosts', value: 0, tone: 'mono' as const },
              { label: 'Total Reviewed', value: 5, tone: 'mono' as const },
            ],
            bullets: [
              'Every reviewed submission passed identity and bank verification on the first pass.',
              'Zero fraudulent or incomplete payout accounts detected in this cycle.',
            ],
          },
          {
            label: 'Decisions today',
            value: '0',
            note: 'Last reviewed 1d ago',
            icon: 'list-check',
            badge: 'Idle',
            badgeTone: 'neutral' as const,
            description: 'Total KYC approvals and rejections completed during the current calendar day.',
            fields: [
              { label: 'Decisions Today', value: 0, tone: 'mono' as const },
              { label: 'Last Decision', value: '1d ago', tone: 'default' as const },
              { label: 'Backlog Count', value: 0, tone: 'green' as const },
              { label: 'Mode', value: mode.toUpperCase(), tone: 'mono' as const },
            ],
            bullets: [
              'No new submissions required manual action today.',
              'New host KYC requests trigger alerts in Pending Actions automatically.',
            ],
          },
        ].map((m, idx) => {
          const tones = ['blue', 'green', 'brand', 'neutral'] as const;
          const curves = ['steady', 'flat', 'climb', 'flat'] as const;
          const open = () =>
            openCardDetail({
              title: m.label,
              subtitle: 'KYC Verification SLA',
              badge: m.badge,
              badgeTone: m.badgeTone,
              icon: m.icon,
              metricValue: m.value,
              metricCaption: m.note,
              tone: m.badgeTone === 'green' ? 'green' : 'default',
              description: m.description,
              fields: m.fields,
              bullets: m.bullets,
              actionLabel: 'View Approved Hosts',
              actionPath: '/people/kyc/approved',
            });
          return (
            <KpiStatCard
              key={m.label}
              label={m.label}
              value={m.value}
              icon={m.icon}
              tone={m.badgeTone === 'green' ? 'green' : tones[idx % tones.length]}
              trend={m.badge}
              trendDirection={m.badgeTone === 'green' ? 'up' : 'neutral'}
              trendLabel={m.note}
              sparkline={curves[idx % curves.length]}
              onClick={open}
            />
          );
        })}
      </div>

      {/* Action queue & Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-6 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
              <FiIcon name="list-check" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>Action queue</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/people/kyc/approved')}
              className="text-xs font-medium text-[#960d32] dark:text-[#ff9fb0] hover:underline"
            >
              View approved →
            </button>
          </div>
          <div className="divide-y divide-[#f5ecea] dark:divide-[#3a121f] border border-[#ebdcd9] dark:border-[#4d202b] rounded-xl overflow-hidden">
            {[
              { name: 'Aarav Kulkarni', doc: 'PAN + Bank Proof', submitted: '21 Dec 2026 · 10:15 am' },
              { name: 'Meera Nair', doc: 'PAN + Aadhaar', submitted: '21 Dec 2026 · 09:42 am' },
              { name: 'Siddharth Rao', doc: 'PAN + Cancelled Cheque', submitted: '20 Dec 2026 · 06:20 pm' },
              { name: 'Ananya Joshi', doc: 'PAN + GST Cert', submitted: '20 Dec 2026 · 03:55 pm' },
              { name: 'Kabir Mehta', doc: 'PAN + Bank Proof', submitted: '19 Dec 2026 · 05:10 pm' },
            ].map((q) => (
              <div key={q.name} className="px-4 py-3 flex items-center justify-between gap-3 bg-[#fbf5f3]/60 dark:bg-[#1b070d]">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">{q.name}</div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                    {q.doc} · {q.submitted}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] shrink-0">
                  Pending
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
              <FiIcon name="clock" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>Recent activity</span>
            </h2>
            <span className="text-[11px] font-mono text-[#6b524f] dark:text-[#b39a96]">5 records</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Host</th>
                <th className="px-5 py-2.5">Result</th>
                <th className="px-5 py-2.5 text-right">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {VERIFIED_KYC_ROWS.map((item, idx) => (
                <tr
                  key={item.email}
                  tabIndex={0}
                  onClick={() =>
                    openCardDetail({
                      title: item.name,
                      subtitle: `KYC Record · ${item.email}`,
                      badge: 'Verified',
                      badgeTone: 'green',
                      icon: 'badge-check',
                      description: `KYC verification completed ${idx < 2 ? '1 day ago' : '2 days ago'} with approval granted.`,
                      fields: [
                        { label: 'Host Name', value: item.name, tone: 'default' },
                        { label: 'Email', value: item.email, tone: 'default' },
                        { label: 'Phone', value: item.phone, tone: 'mono' },
                        { label: 'Submitted', value: item.submitted, tone: 'mono' },
                        { label: 'Decision', value: 'Verified', tone: 'green' },
                        { label: 'Reviewed', value: idx < 2 ? '1d ago' : '2d ago', tone: 'mono' },
                      ],
                      bullets: [
                        'All required KYC documents were verified within SLA.',
                        'Payout rail and public profile are active for this host.',
                      ],
                      actionLabel: 'Open Verified KYC',
                      actionPath: '/people/kyc/approved',
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openCardDetail({
                        title: item.name,
                        subtitle: `KYC Record · ${item.email}`,
                        badge: 'Verified',
                        badgeTone: 'green',
                        icon: 'badge-check',
                        description: `KYC verification completed ${idx < 2 ? '1 day ago' : '2 days ago'} with approval granted.`,
                        fields: [
                          { label: 'Host Name', value: item.name, tone: 'default' },
                          { label: 'Email', value: item.email, tone: 'default' },
                          { label: 'Phone', value: item.phone, tone: 'mono' },
                          { label: 'Submitted', value: item.submitted, tone: 'mono' },
                          { label: 'Decision', value: 'Verified', tone: 'green' },
                          { label: 'Reviewed', value: idx < 2 ? '1d ago' : '2d ago', tone: 'mono' },
                        ],
                        bullets: [
                          'All required KYC documents were verified within SLA.',
                          'Payout rail and public profile are active for this host.',
                        ],
                        actionLabel: 'Open Verified KYC',
                        actionPath: '/people/kyc/approved',
                      });
                    }
                  }}
                  className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-2.5 font-medium text-[#2b0a14] dark:text-white">
                    {item.name}
                  </td>
                  <td className="px-5 py-2.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]">
                      Verified
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono text-[#6b524f] dark:text-[#b39a96]">
                    {idx < 2 ? '1d ago' : '2d ago'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export function Host360Page() {
  const { hosts, inspectHost } = useAdmin();
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | 'Starter' | 'PRO'>('all');

  const filtered = hosts.filter((h) => {
    if (planFilter !== 'all' && h.plan !== planFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !h.name.toLowerCase().includes(q) && !h.email.toLowerCase().includes(q)) return false;
    return true;
  });

  const pagination = usePagination(filtered, 5, `${planFilter}|${search}`);
  const displayed = pagination.pageItems;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Host Profiles
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          Unified host intelligence across plans, services, bookings, and account managers.
        </p>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Hosts"
          value={hosts.length}
          icon="users"
          tone="blue"
          trend="100%"
          trendDirection="up"
          trendLabel="onboarded"
          sparkline="wave"
        />
        <KpiStatCard
          label="Pro Tier"
          value={hosts.filter((h) => h.plan === 'PRO').length}
          icon="award"
          tone="brand"
          trend="Paid tier"
          trendDirection="up"
          trendLabel="subscribers"
          sparkline="climb"
        />
        <KpiStatCard
          label="Total Services"
          value={hosts.reduce((acc, h) => acc + h.servicesCount, 0)}
          icon="layers"
          tone="amber"
          trend="Live"
          trendDirection="up"
          trendLabel="published listings"
          sparkline="steady"
        />
        <KpiStatCard
          label="Verified Hosts"
          value={hosts.filter((h) => h.verified).length}
          icon="shield-check"
          tone="green"
          trend="Cleared"
          trendDirection="up"
          trendLabel="identity verified"
          sparkline="up"
        />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-52 max-w-md">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, handle, or email..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          />
        </div>

        <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
          {(['all', 'Starter', 'PRO'] as const).map((plan) => (
            <button
              key={plan}
              type="button"
              onClick={() => setPlanFilter(plan)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                planFilter === plan
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14]'
              }`}
            >
              {plan === 'all' ? 'All plans' : plan}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {displayed.map((h) => (
            <div
              key={h.id}
              role="button"
              tabIndex={0}
              onClick={() => inspectHost(h.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  inspectHost(h.id);
                }
              }}
              className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                  {h.name}
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                  {h.handle} · {h.plan} · {h.bookingsCount} bookings
                </div>
              </div>
              <span className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] shrink-0">
                View profile →
              </span>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Business</th>
                <th className="px-5 py-2.5">Contact Details</th>
                <th className="px-5 py-2.5">Plan</th>
                <th className="px-5 py-2.5 text-right">Bookings</th>
                <th className="px-5 py-2.5 text-right">Revenue</th>
                <th className="px-5 py-2.5">Account Manager</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {displayed.map((h) => (
                <tr
                  key={h.id}
                  tabIndex={0}
                  onClick={() => inspectHost(h.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      inspectHost(h.id);
                    }
                  }}
                  className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {h.name.charAt(0)}
                      </span>
                      <div>
                        <div className="font-semibold text-[#2b0a14] dark:text-white">{h.name}</div>
                        <div className="text-[11px] text-[#8c716d]">{h.handle}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{h.email}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        h.plan === 'PRO'
                          ? 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                      }`}
                    >
                      {h.plan}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-right tabular-nums text-[#2b0a14] dark:text-white">
                    {h.bookingsCount}
                  </td>
                  <td className="px-5 py-3 font-mono text-right font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    ₹0
                  </td>
                  <td className="px-5 py-3 text-[#8c716d]">—</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        inspectHost(h.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32]"
                    >
                      <FiIcon name="arrow-up-right-from-square" size="xs" />
                      <span>View profile</span>
                    </button>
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
          itemLabel="hosts"
        />
      </section>
    </div>
  );
}

const GUEST_360_ROWS = [
  { name: 'Shubham Datarkar', phone: '+91 79041 69359', email: 'sndatarkar@gmail.com', bookings: '5 · 3 lost', spent: '₹1', last: '16 Dec 2026', account: 'Registered' },
  { name: 'Aastha Nikhare', phone: '+91 92843 99827', email: 'nikhareaastha@gmail.com', bookings: '3 · 3 lost', spent: '₹0', last: '16 Dec 2026', account: 'Registered' },
  { name: 'Sakshi Milmile', phone: '+91 95452 39388', email: 'sakshimilmile23@gmail.com', bookings: '1', spent: '₹0', last: '11 Dec 2026', account: 'Registered' },
  { name: 'Write2 Test Guest', phone: '—', email: 'write2sndatarkar@gmail.com', bookings: '1', spent: '₹0', last: '11 Dec 2026', account: 'Guest' },
  { name: 'Arjun Mehta', phone: '+91 98765 43202', email: 'arjun.demo@demo.meeticulous.test', bookings: '6', spent: '₹6,195', last: '28 Nov 2026', account: 'Registered' },
  { name: 'Mohini Daf', phone: '+91 72765 44038', email: 'mohini@booksalot.in', bookings: '5 · 1 lost', spent: '₹0', last: '21 Nov 2026', account: 'Guest' },
  { name: 'Kabir Shaikh', phone: '+91 98765 43204', email: 'kabir.demo@demo.meeticulous.test', bookings: '6', spent: '₹7,894', last: '18 Nov 2026', account: 'Registered' },
  { name: 'Meera Iyer', phone: '+91 98765 43205', email: 'meera.demo@demo.meeticulous.test', bookings: '9', spent: '₹8,193', last: '16 Nov 2026', account: 'Registered' },
];

export function Guest360Page() {
  const { openCardDetail } = useAdmin();
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<'All' | 'Registered' | 'Guest'>('All');

  const filtered = GUEST_360_ROWS.filter((g) => {
    if (accountFilter !== 'All' && g.account !== accountFilter) return false;
    const q = search.trim().toLowerCase();
    return (
      !q ||
      g.name.toLowerCase().includes(q) ||
      g.email.toLowerCase().includes(q) ||
      g.phone.toLowerCase().includes(q)
    );
  });

  const guestPagination = usePagination(filtered, 5, `${accountFilter}|${search}`);
  const displayedGuests = guestPagination.pageItems;

  const inspectGuest = (g: (typeof GUEST_360_ROWS)[number]) => {
    openCardDetail({
      title: g.name,
      subtitle: `Guest Profile · ${g.email}`,
      badge: g.account,
      badgeTone: g.account === 'Registered' ? 'green' : 'neutral',
      icon: 'user',
      metricValue: g.spent,
      metricCaption: `Lifetime spend · ${g.bookings} bookings (Last: ${g.last})`,
      description: `Customer profile and booking history summary for ${g.name}.`,
      fields: [
        { label: 'Full Name', value: g.name, tone: 'default' },
        { label: 'Account Type', value: g.account, tone: g.account === 'Registered' ? 'green' : 'default' },
        { label: 'Email', value: g.email, tone: 'default' },
        { label: 'Phone', value: g.phone, tone: 'mono' },
        { label: 'Total Bookings', value: g.bookings, tone: 'mono' },
        { label: 'Lifetime Spend', value: g.spent, tone: 'green' },
        { label: 'Last Booking', value: g.last, tone: 'mono' },
      ],
      bullets: [
        `Account classification: ${g.account}.`,
        'Click View Bookings below to see each booking’s payment and session details.',
      ],
      actionLabel: 'View Bookings',
      actionPath: '/operations/bookings',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Guest Profiles
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          13 guests who have booked sessions on the platform.
        </p>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Guests"
          value={13}
          icon="users"
          tone="blue"
          trend="+18.4%"
          trendDirection="up"
          trendLabel="6 registered · 2 guest checkouts"
          sparkline="wave"
        />
        <KpiStatCard
          label="Registered Rate"
          value="75%"
          icon="user-check"
          tone="green"
          trend="Verified"
          trendDirection="up"
          trendLabel="phone & OTP checked"
          sparkline="up"
        />
        <KpiStatCard
          label="Combined Spend"
          value="₹22,283"
          icon="indian-rupee-sign"
          tone="amber"
          trend="+12.6%"
          trendDirection="up"
          trendLabel="includes demo history"
          sparkline="climb"
        />
        <KpiStatCard
          label="Repeat Guests"
          value={6}
          icon="refresh"
          tone="brand"
          trend="46%"
          trendDirection="up"
          trendLabel="≥2 bookings recorded"
          sparkline="steady"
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
            placeholder="Search by name, phone, or email..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
          />
        </div>

        <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
          {(['All', 'Registered', 'Guest'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setAccountFilter(tab)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                accountFilter === tab
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {displayedGuests.map((g) => (
            <div
              key={g.email}
              onClick={() => inspectGuest(g)}
              className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                  {g.name}
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                  {g.bookings} bookings · {g.spent} · {g.last}
                </div>
              </div>
              <span className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] shrink-0">
                View profile →
              </span>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Guest</th>
                <th className="px-5 py-2.5">Contact</th>
                <th className="px-5 py-2.5">Bookings</th>
                <th className="px-5 py-2.5 text-right">Spent</th>
                <th className="px-5 py-2.5">Last booking</th>
                <th className="px-5 py-2.5">Account</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {displayedGuests.map((g) => (
                <tr
                  key={g.email}
                  onClick={() => inspectGuest(g)}
                  className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] text-xs font-semibold flex items-center justify-center shrink-0">
                        {g.name.charAt(0)}
                      </span>
                      <span className="font-semibold text-[#2b0a14] dark:text-white">{g.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-mono text-[11px] text-[#2b0a14] dark:text-white">{g.phone}</div>
                    <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">{g.email}</div>
                  </td>
                  <td className="px-5 py-3 font-mono text-[#2b0a14] dark:text-white">{g.bookings}</td>
                  <td className="px-5 py-3 font-mono text-right font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    {g.spent}
                  </td>
                  <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                    {g.last}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        g.account === 'Registered'
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0]'
                      }`}
                    >
                      {g.account}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        inspectGuest(g);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32]"
                    >
                      <FiIcon name="arrow-up-right-from-square" size="xs" />
                      <span>View profile</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={guestPagination.page}
          pageSize={guestPagination.pageSize}
          totalItems={guestPagination.totalItems}
          totalPages={guestPagination.totalPages}
          onPageChange={guestPagination.setPage}
          onPageSizeChange={guestPagination.setPageSize}
          itemLabel="guests"
        />
      </section>
    </div>
  );
}
