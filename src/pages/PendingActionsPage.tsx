import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';

const PENDING_TREND_SERIES = [
  {
    key: 'total_pending',
    label: 'Open Queue Items',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'latest' as const,
    values: {
      '7d': [18, 22, 16, 19, 14, 17, 13],
      '30d': [12, 19, 24, 17, 29, 21, 16, 13],
      '90d': [9, 15, 21, 18, 26, 22, 17, 13],
      mtd: [16, 21, 18, 22, 15, 14, 13],
    },
  },
  {
    key: 'resolved',
    label: 'Resolved Items',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [4, 7, 9, 6, 11, 8, 9],
      '30d': [8, 12, 14, 19, 16, 23, 18, 21],
      '90d': [18, 24, 31, 28, 36, 42, 39, 44],
      mtd: [6, 9, 11, 14, 12, 16, 15],
    },
  },
  {
    key: 'retries',
    label: 'Delivery Retries',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [2, 3, 2, 4, 2, 3, 2],
      '30d': [3, 5, 6, 4, 8, 5, 4, 3],
      '90d': [5, 7, 9, 8, 11, 9, 7, 6],
      mtd: [3, 4, 3, 5, 4, 3, 3],
    },
  },
];

export function PendingActionsPage() {
  const navigate = useNavigate();
  const {
    queueGroups,
    pendingTotal,
    unverifiedHostsCount,
    resolveQueueGroup,
    setDrawer,
    openCardDetail,
  } = useAdmin();

  const resolveAll = () => {
    queueGroups.forEach((g) => {
      if (!g.resolved) {
        resolveQueueGroup(g.id, 'Cleared all pending queues');
      }
    });
  };

  const clearQueues = [
    { label: 'Payouts', count: 0, path: '/money/payouts' },
    { label: 'Abandoned bookings', count: 0, path: '/operations/bookings' },
    { label: 'Reviews moderation', count: 0, path: '/support/reviews' },
    { label: 'Disputes', count: 0, path: '/support/disputes' },
  ];

  return (
    <div className="space-y-6">
      {/* Minimal Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Pending Actions
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            {pendingTotal > 0
              ? `${pendingTotal} items awaiting action`
              : 'All queues clear'}
          </p>
        </div>

        {pendingTotal > 0 && (
          <button
            type="button"
            onClick={resolveAll}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Resolve All ({pendingTotal})
          </button>
        )}
      </div>

      {/* Clean Action Queue List (No verbose details) */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] divide-y divide-[#f5ecea] dark:divide-[#3a121f] overflow-hidden">
        {queueGroups.map((group) => {
          const count =
            group.id === 'kyc' && !group.resolved ? unverifiedHostsCount : group.resolved ? 0 : group.count;

          return (
            <div
              key={group.id}
              className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#fdf2f4]/40 dark:hover:bg-[#3d0516]/30 transition-colors"
            >
              <button
                type="button"
                onClick={() => {
                  if (group.id === 'kyc') {
                    setDrawer({
                      type: 'hosts',
                      title: `Pending Verifications (${unverifiedHostsCount})`,
                      subtitle: 'KYC Queue',
                    });
                  } else {
                    openCardDetail({
                      title: group.title,
                      subtitle: group.subtitle,
                      badge: group.resolved ? 'Resolved' : `${count} pending`,
                      badgeTone: group.resolved ? 'green' : 'danger',
                      icon: group.id === 'emails' ? 'envelope' : 'bell',
                      metricValue: count,
                      metricCaption: group.resolved ? 'Queue cleared' : 'Items awaiting retry',
                      tone: group.resolved ? 'green' : 'danger',
                      bullets: group.details,
                      actionLabel: group.resolved ? undefined : group.actionLabel,
                      onAction: group.resolved ? undefined : () => resolveQueueGroup(group.id),
                    });
                  }
                }}
                className="flex items-center gap-3.5 min-w-0 text-left flex-1"
              >
                <span
                  className={`w-10 h-10 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 tabular-nums ${
                    group.resolved
                      ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                      : group.severity === 'danger'
                      ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                      : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                  }`}
                >
                  {count}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#2b0a14] dark:text-white truncate">
                      {group.title}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        group.resolved
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                      }`}
                    >
                      {group.resolved ? 'Resolved' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6b524f] dark:text-[#b39a96] truncate mt-0.5">
                    {group.subtitle}
                  </p>
                </div>
              </button>

              <div className="shrink-0">
                {group.id === 'kyc' ? (
                  <button
                    type="button"
                    disabled={group.resolved}
                    onClick={() =>
                      setDrawer({
                        type: 'hosts',
                        title: `Pending Verifications (${unverifiedHostsCount})`,
                        subtitle: 'KYC Queue',
                      })
                    }
                    className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {group.resolved ? 'Done' : 'Review'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={group.resolved}
                    onClick={() => resolveQueueGroup(group.id)}
                    className="h-8 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] hover:border-[#960d32] disabled:opacity-45 text-[#2b0a14] dark:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {group.resolved ? 'Queued' : 'Retry'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Compact Clear Queues Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {clearQueues.map((q) => (
          <div
            key={q.label}
            role="button"
            tabIndex={0}
            onClick={() => navigate(q.path)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(q.path);
              }
            }}
            className="group bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#e0506f] px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                {q.label}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#17603c] dark:text-[#86efac] mt-0.5">
                <FiIcon name="check-circle" size="xs" />
                <span>Clear</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <DetailsTrigger
                label="Info"
                onClick={() =>
                  openCardDetail({
                    title: q.label,
                    subtitle: 'Operational Queue Status',
                    badge: 'Clear',
                    badgeTone: 'green',
                    icon: 'check-circle',
                    metricValue: q.count,
                    metricCaption: 'Items awaiting action',
                    tone: 'green',
                    description: `No pending items are waiting in the ${q.label} queue.`,
                    actionLabel: `Open ${q.label}`,
                    actionPath: q.path,
                  })
                }
              />
              <FiIcon name="angle-small-right" size="md" className="text-[#8c716d] group-hover:text-[#960d32] dark:group-hover:text-[#ff9fb0] transition-colors" />
            </div>
          </div>
        ))}
      </section>

      <AnalyticsExplorerChart
        title="Queue Backlog & Resolution Trend"
        subtitle="Track open items, resolved actions, and retry attempts across any date and time"
        series={PENDING_TREND_SERIES}
        defaultActiveKeys={['total_pending', 'resolved', 'retries']}
        defaultRange="30d"
      />
    </div>
  );
}
