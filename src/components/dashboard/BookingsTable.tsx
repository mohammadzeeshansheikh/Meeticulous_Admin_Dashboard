import { useMemo, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { PaginationBar, usePagination } from '../common/PaginationBar';
import type { BookingStatus } from '../../types/admin';

interface BookingsTableProps {
  limit?: number;
  title?: string;
  subtitle?: string;
  statusFilter?: 'all' | BookingStatus;
  onStatusFilterChange?: (next: 'all' | BookingStatus) => void;
}

export function BookingsTable({
  limit = 5,
  title = 'Recent Bookings',
  subtitle = 'Click any row to view payment details, host info, or update status',
  statusFilter: controlledFilter,
  onStatusFilterChange,
}: BookingsTableProps) {
  const { bookings, excludeTest, inspectBooking } = useAdmin();
  const [internalFilter, setInternalFilter] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');

  const statusFilter = controlledFilter ?? internalFilter;
  const setStatusFilter = (next: 'all' | BookingStatus) => {
    if (onStatusFilterChange) {
      onStatusFilterChange(next);
    } else {
      setInternalFilter(next);
    }
  };

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (excludeTest && b.isTest) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (
        q &&
        !b.title.toLowerCase().includes(q) &&
        !b.host.toLowerCase().includes(q) &&
        !b.guest.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, excludeTest, statusFilter, search]);

  const pagination = usePagination(filteredList, limit, `${statusFilter}|${search}|${excludeTest}`);
  const displayedBookings = pagination.pageItems;

  const statusBadgeClass = (status: BookingStatus) => {
    if (status === 'Completed') {
      return 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]';
    }
    if (status === 'Pending') {
      return 'bg-[#f5ecea] dark:bg-[#34201f] text-[#4d3634] dark:text-[#d9c4c0]';
    }
    return 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]';
  };

  return (
    <section
      id="recent-bookings"
      className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
            {title}
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by session or host..."
            aria-label="Filter bookings by session or host"
            className="h-9 sm:h-8 w-full sm:w-48 px-3 text-xs rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          />

          <div
            role="tablist"
            aria-label="Filter bookings by status"
            className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
          >
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'Completed', label: 'Paid' },
                { key: 'Pending', label: 'Pending' },
                { key: 'Cancelled', label: 'Cancelled' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.key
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
        {displayedBookings.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
            No bookings match your current filters.{' '}
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSearch('');
              }}
              className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0] ml-1"
            >
              Reset filters
            </button>
          </div>
        ) : (
          displayedBookings.map((b) => (
            <div
              key={b.id}
              role="button"
              tabIndex={0}
              onClick={() => inspectBooking(b.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  inspectBooking(b.id);
                }
              }}
              className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="font-semibold text-xs text-[#2b0a14] dark:text-white truncate">
                  {b.title}
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                  {b.host} · {b.date}
                </div>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span
                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${statusBadgeClass(
                      b.status,
                    )}`}
                  >
                    {b.status}
                  </span>
                  {b.isTest && (
                    <span className="text-[10px] font-mono text-[#6b524f] dark:text-[#b39a96] bg-[#f5ecea] dark:bg-[#3a121f] px-1.5 py-0.5 rounded">
                      Test
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono text-sm font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {b.amountLabel}
                </div>
                <div className="text-[11px] text-[#960d32] dark:text-[#ff9fb0] font-medium mt-0.5">
                  View →
                </div>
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
              <th className="px-5 py-2.5">Session</th>
              <th className="px-5 py-2.5">Host</th>
              <th className="px-5 py-2.5">Date</th>
              <th className="px-5 py-2.5">Amount</th>
              <th className="px-5 py-2.5">Status</th>
              <th className="px-5 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {displayedBookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[#8c716d] dark:text-[#b39a96]">
                  No bookings match your current filters.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSearch('');
                    }}
                    className="underline font-semibold text-[#960d32] dark:text-[#ff9fb0] ml-1"
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            ) : (
              displayedBookings.map((b) => (
                <tr
                  key={b.id}
                  tabIndex={0}
                  onClick={() => inspectBooking(b.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      inspectBooking(b.id);
                    }
                  }}
                  className="hover:bg-[#fdf2f4]/60 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3 font-medium text-[#2b0a14] dark:text-white">
                    <span>{b.title}</span>
                    {b.isTest && (
                      <span className="ml-2 text-[10px] font-mono text-[#6b524f] dark:text-[#b39a96] bg-[#f5ecea] dark:bg-[#3a121f] px-1.5 py-0.5 rounded">
                        Test
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{b.host}</td>
                  <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96] tabular-nums whitespace-nowrap">
                    {b.date}
                  </td>
                  <td className="px-5 py-3 font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums whitespace-nowrap">
                    {b.amountLabel}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap ${statusBadgeClass(
                        b.status,
                      )}`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-[#960d32] dark:text-[#ff9fb0] font-medium whitespace-nowrap">
                    View →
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
        itemLabel="bookings"
      />
    </section>
  );
}
