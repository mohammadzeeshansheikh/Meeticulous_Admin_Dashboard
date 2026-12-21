export type SkeletonVariant =
  | 'dashboard'
  | 'table'
  | 'charts'
  | 'board'
  | 'inbox'
  | 'form'
  | 'cards';

export function resolveSkeletonVariant(pathname: string): SkeletonVariant {
  if (pathname === '/') return 'dashboard';

  if (
    pathname === '/revenue' ||
    pathname === '/marketing' ||
    pathname === '/activation' ||
    pathname === '/money/finance' ||
    pathname === '/sales/reports' ||
    pathname === '/support/insights'
  ) {
    return 'charts';
  }

  if (
    pathname === '/sales/pipeline' ||
    pathname === '/sales/desk' ||
    pathname === '/sales/follow-ups'
  ) {
    return 'board';
  }

  if (
    pathname === '/support/inbox' ||
    pathname === '/support/disputes' ||
    pathname === '/support/feedback' ||
    pathname === '/support/tithi'
  ) {
    return 'inbox';
  }

  if (
    pathname === '/system/settings' ||
    pathname === '/marketing/notifications'
  ) {
    return 'form';
  }

  if (
    pathname === '/money/plans' ||
    pathname === '/marketing/cold-sequences' ||
    pathname === '/marketing/lifecycle-sequences' ||
    pathname === '/marketing/templates' ||
    pathname === '/pending-actions' ||
    pathname.startsWith('/sales/cold-calling')
  ) {
    return 'cards';
  }

  return 'table';
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

function PageHeaderSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48 rounded-lg" />
        <Skeleton className="h-3.5 w-72 max-w-[75vw]" />
      </div>
      <Skeleton className="h-8 w-32 rounded-lg" />
    </div>
  );
}

function KpiStripSkeleton({ withSparkline = false }: { withSparkline?: boolean }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 min-h-[144px] flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="w-11 h-11 rounded-xl shrink-0" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <div className="mt-4">
            <Skeleton className="h-8 w-28 rounded-md" />
            <Skeleton className="h-3 w-36 mt-2.5" />
          </div>
          {withSparkline && <Skeleton className="h-10 w-full rounded-lg mt-4" />}
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
      {/* Header bar */}
      <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-52 max-w-[65vw]" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>

      {/* Column header strip */}
      <div className="hidden md:grid grid-cols-5 gap-4 px-5 py-2.5 bg-[#fbf5f3] dark:bg-[#1b070d] border-b border-[#ebdcd9] dark:border-[#4d202b]">
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={idx} className="h-3 w-20" />
        ))}
      </div>

      {/* Rows */}
      <div className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="px-5 py-3.5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
              <div className="space-y-1.5 min-w-0 flex-1 max-w-xs">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-2.5 w-48 max-w-full" />
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-6 shrink-0">
              <Skeleton className="h-5 w-16 rounded-md" />
              <Skeleton className="h-3.5 w-12" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination bar placeholder */}
      <div className="px-5 py-3 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/70 dark:bg-[#1b070d]/60 flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-40" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-7 w-14 rounded-md" />
          <Skeleton className="h-7 w-7 rounded-md" />
          <Skeleton className="h-7 w-7 rounded-md" />
          <Skeleton className="h-7 w-14 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-5 w-16 rounded-md shrink-0" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <div className="pt-2 border-t border-[#f5ecea] dark:border-[#3a121f] flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({ variant }: { variant: SkeletonVariant }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading page content"
      className="skeleton-reveal space-y-6"
    >
      <span className="sr-only">Loading...</span>
      <PageHeaderSkeleton />

      {variant === 'dashboard' && (
        <>
          <div className="rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] px-4 py-3 flex items-center justify-between gap-4">
            <Skeleton className="h-3.5 w-2/3 max-w-lg" />
            <Skeleton className="h-3.5 w-14" />
          </div>
          <KpiStripSkeleton />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3.5 flex items-center justify-between"
              >
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-10" />
              </div>
            ))}
          </div>
          <TableRowsSkeleton rows={5} />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex items-center gap-3.5"
              >
                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-44 max-w-full" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === 'table' && (
        <>
          <KpiStripSkeleton />
          <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-9 w-64 max-w-full rounded-lg" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-20 rounded-lg" />
              <Skeleton className="h-8 w-20 rounded-lg" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
          <TableRowsSkeleton rows={5} />
        </>
      )}

      {variant === 'charts' && (
        <>
          <KpiStripSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
              <Skeleton className="h-4 w-36" />
              <div className="flex items-center justify-center py-4">
                <Skeleton className="w-44 h-44 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            </div>
            <div className="lg:col-span-7 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-7 w-28 rounded-lg" />
              </div>
              <Skeleton className="h-60 w-full rounded-xl" />
            </div>
          </div>
          <TableRowsSkeleton rows={4} />
        </>
      )}

      {variant === 'board' && (
        <>
          <KpiStripSkeleton />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, colIdx) => (
              <div
                key={colIdx}
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#f5ecea] dark:border-[#3a121f]">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-5 w-7 rounded-md" />
                </div>
                {Array.from({ length: 3 }).map((_, cardIdx) => (
                  <div
                    key={cardIdx}
                    className="p-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] space-y-2"
                  >
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-2.5 w-16" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {variant === 'inbox' && (
        <>
          <KpiStripSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] divide-y divide-[#f5ecea] dark:divide-[#3a121f] overflow-hidden">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2.5 w-28" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-7 bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
              <div className="space-y-2 pb-3 border-b border-[#f5ecea] dark:border-[#3a121f]">
                <Skeleton className="h-5 w-52" />
                <Skeleton className="h-3 w-40" />
              </div>
              <Skeleton className="h-16 w-3/4 rounded-xl" />
              <Skeleton className="h-16 w-2/3 ml-auto rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl mt-6" />
            </div>
          </div>
        </>
      )}

      {variant === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-6 space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <div className="space-y-2 pt-4 border-t border-[#f5ecea] dark:border-[#3a121f]">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-11 w-64 max-w-full rounded-xl" />
              <Skeleton className="h-3 w-full" />
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-[#f5ecea] dark:border-[#3a121f]">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-64 max-w-[60vw]" />
              </div>
              <Skeleton className="h-7 w-12 rounded-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-16 rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {variant === 'cards' && (
        <>
          <KpiStripSkeleton />
          <CardGridSkeleton count={6} />
        </>
      )}
    </div>
  );
}
