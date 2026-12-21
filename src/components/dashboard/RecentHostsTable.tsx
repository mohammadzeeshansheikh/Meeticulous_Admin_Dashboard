import { useMemo, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { PaginationBar, usePagination } from '../common/PaginationBar';

interface RecentHostsTableProps {
  limit?: number;
}

export function RecentHostsTable({ limit = 5 }: RecentHostsTableProps) {
  const { hosts, verifyHost, inspectHost } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'verified' | 'unverified' | 'PRO'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hosts.filter((h) => {
      if (filter === 'verified' && !h.verified) return false;
      if (filter === 'unverified' && h.verified) return false;
      if (filter === 'PRO' && h.plan !== 'PRO') return false;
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

  const pagination = usePagination(filtered, limit, `${filter}|${search}`);
  const displayedHosts = pagination.pageItems;

  return (
    <section
      id="recent-hosts"
      className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            Recent Hosts
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Click any row to see host details or approve verification
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by host or handle..."
            aria-label="Filter recent hosts"
            className="h-9 sm:h-8 w-full sm:w-48 px-3 text-xs rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          />

          <div
            role="tablist"
            aria-label="Filter recent hosts by status"
            className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
          >
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'verified', label: 'Verified' },
                { key: 'unverified', label: 'Pending KYC' },
                { key: 'PRO', label: 'PRO' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                onClick={() => setFilter(tab.key)}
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

      {/* Mobile Card List (< md) */}
      <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
            No hosts match your current filters.{' '}
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearch('');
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
              className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="font-semibold text-xs text-[#2b0a14] dark:text-white truncate">
                  {host.name}
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                  {host.handle} · {host.servicesCount} services · {host.joinedDate}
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
                    {host.verified ? 'Verified' : 'Pending KYC'}
                  </span>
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
                    className="px-3 py-1.5 rounded-md bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-medium transition-colors"
                  >
                    Verify KYC
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
            <tr>
              <th className="px-5 py-2.5">Host</th>
              <th className="px-5 py-2.5">Plan</th>
              <th className="px-5 py-2.5">Services</th>
              <th className="px-5 py-2.5">Joined</th>
              <th className="px-5 py-2.5">KYC Status</th>
              <th className="px-5 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[#8c716d] dark:text-[#b39a96]">
                  No hosts match your current filters.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setSearch('');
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
                  className="hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="font-medium text-[#2b0a14] dark:text-white">{host.name}</div>
                    <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">{host.handle}</div>
                  </td>
                  <td className="px-5 py-3">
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
                  <td className="px-5 py-3 font-mono text-[#2b0a14] dark:text-white tabular-nums">
                    {host.servicesCount}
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
                      {host.verified ? 'Verified' : 'Pending KYC'}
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
  );
}
