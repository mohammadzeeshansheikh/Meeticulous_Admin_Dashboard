import { useEffect, useMemo, useState } from 'react';
import { FiIcon } from './FiIcon';
import { useAdmin } from '../../context/AdminContext';

export function usePagination<T>(
  items: T[],
  initialPageSize = 5,
  resetKey?: string | number
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setPage(1);
  }, [resetKey, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;

  const pageItems = useMemo(
    () => items.slice(startIndex, startIndex + pageSize),
    [items, startIndex, pageSize]
  );

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    totalItems,
    totalPages,
    pageItems,
  };
}

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
}

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function PaginationBar({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  itemLabel = 'items',
}: PaginationBarProps) {
  const { showToast } = useAdmin();

  if (totalItems === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);
  const pageNumbers = buildPageNumbers(page, totalPages);

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page || nextPage < 1 || nextPage > totalPages) return;
    onPageChange(nextPage);
    showToast(`Moved to page ${nextPage} of ${totalPages}`, 'info');
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (nextSize === pageSize) return;
    onPageSizeChange(nextSize);
    showToast(`Showing ${nextSize} ${itemLabel} per page`, 'info');
  };

  return (
    <div className="px-4 sm:px-5 py-3 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/70 dark:bg-[#1b070d]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#6b524f] dark:text-[#d9c4c0]">
        <span className="tabular-nums">
          Showing{' '}
          <strong className="font-semibold text-[#2b0a14] dark:text-white">
            {start}–{end}
          </strong>{' '}
          of{' '}
          <strong className="font-semibold text-[#2b0a14] dark:text-white">
            {totalItems}
          </strong>{' '}
          {itemLabel}
        </span>

        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6b524f] dark:text-[#b39a96]">
          <span>Rows:</span>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            aria-label={`Rows per page for ${itemLabel}`}
            className="h-7 px-2 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#2b0a14] dark:text-white text-[11px] font-medium focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1 self-start sm:self-auto">
        <button
          type="button"
          onClick={() => handlePageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="h-7 px-2.5 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[11px] font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32]/60 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1"
        >
          <FiIcon name="angle-small-left" size="xs" />
          <span>Prev</span>
        </button>

        {pageNumbers.map((num, idx) =>
          num === 'ellipsis' ? (
            <span
              key={`dots-${idx}`}
              className="px-1.5 text-[11px] text-[#8c716d] dark:text-[#b39a96] select-none"
            >
              …
            </span>
          ) : (
            <button
              key={num}
              type="button"
              onClick={() => handlePageChange(num)}
              aria-current={num === page ? 'page' : undefined}
              className={`min-w-7 h-7 px-2 rounded-md text-[11px] font-mono font-semibold tabular-nums transition-colors ${
                num === page
                  ? 'bg-[#960d32] text-white border border-[#960d32]'
                  : 'bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#ebdcd9] border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32]/60'
              }`}
            >
              {num}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handlePageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="h-7 px-2.5 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[11px] font-medium text-[#2b0a14] dark:text-white hover:border-[#960d32]/60 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1"
        >
          <span>Next</span>
          <FiIcon name="angle-small-right" size="xs" />
        </button>
      </div>
    </div>
  );
}
