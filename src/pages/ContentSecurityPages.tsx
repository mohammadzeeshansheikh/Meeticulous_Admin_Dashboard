import { useMemo, useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';
import {
  AllowlistIpItem,
  BlockedIpItem,
  BlogCommentItem,
  INITIAL_ALLOWLIST_IPS,
  INITIAL_BLOCKED_IPS,
  INITIAL_BLOG_COMMENTS,
  INITIAL_RESERVED_SLUGS,
  INITIAL_TESTIMONIALS,
  ReservedSlugItem,
  TestimonialItem,
  TOP_BLOG_REACTIONS,
} from '../data/adminModulesData';

// ── Content -> Community -> Testimonials ──
export function TestimonialsPage() {
  const { showToast } = useAdmin();
  const [tab, setTab] = useState<'Pending' | 'Approved' | 'Rejected' | 'All'>('Pending');
  const [items, setItems] = useState<TestimonialItem[]>(INITIAL_TESTIMONIALS);
  const shareUrl = 'https://meeticulous.com/submit-review';

  const filtered = useMemo(
    () => (tab === 'All' ? items : items.filter((i) => i.status === tab)),
    [items, tab]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard restrictions
    }
    showToast('Copied review submission link.', 'success');
  };

  const setStatus = (id: string, status: TestimonialItem['status']) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    showToast(`Marked review as ${status}.`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Testimonials
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Reviews of Meeticulous from signed-in hosts and guests
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['Pending', 'Approved', 'Rejected', 'All'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t
                  ? 'bg-[#960d32] text-white'
                  : 'bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]/40'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Share Link Card */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-xs text-[#6b524f] dark:text-[#d9c4c0] min-w-0">
          Share this link to collect reviews:{' '}
          <span className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] break-all">
            {shareUrl}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="h-8 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]/50 inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <FiIcon name="copy" size="xs" />
          <span>Copy link</span>
        </button>
      </div>

      {/* Moderation Body */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] mx-auto flex items-center justify-center mb-3">
            <FiIcon name="star" size="lg" />
          </div>
          <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white">
            Nothing here yet
          </h2>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-1 max-w-sm mx-auto">
            Reviews submitted at <span className="font-mono">/submit-review</span> land here for approval.
            Only approved reviews with public consent appear on the Wall of Love.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#2b0a14] dark:text-white">{item.author}</div>
                  <div className="text-xs text-[#8c716d]">{item.role}</div>
                </div>
                <span className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24]">
                  {'★'.repeat(item.rating)}
                </span>
              </div>
              <p className="text-xs text-[#4d3634] dark:text-[#d9c4c0] leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStatus(item.id, 'Approved')}
                  className="px-3 py-1 rounded-lg bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] text-xs font-semibold"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(item.id, 'Rejected')}
                  className="px-3 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[#6b524f] dark:text-[#d9c4c0] text-xs font-medium"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Content -> Community -> Blog Comments ──
export function BlogCommentsPage() {
  const { showToast } = useAdmin();
  const [tab, setTab] = useState<'Pending' | 'Live' | 'Rejected'>('Pending');
  const [comments, setComments] = useState<BlogCommentItem[]>(INITIAL_BLOG_COMMENTS);

  const filtered = useMemo(
    () => comments.filter((c) => c.status === tab),
    [comments, tab]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Blog comments
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Comments go live by themselves. Ones with links wait here for you.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['Pending', 'Live', 'Rejected'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t
                  ? 'bg-[#960d32] text-white'
                  : 'bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Comments Queue */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center text-xs text-[#8c716d]">
            No {tab.toLowerCase()} comments.
          </div>
        ) : (
          <div className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {filtered.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                    {c.author}{' '}
                    <span className="font-normal text-[#8c716d]">on</span>{' '}
                    <span className="font-mono text-[#960d32] dark:text-[#ff9fb0]">{c.post}</span>
                  </div>
                  <p className="text-xs text-[#4d3634] dark:text-[#d9c4c0] mt-1">{c.comment}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setComments((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: 'Live' } : x)));
                      showToast('Comment approved.', 'success');
                    }}
                    className="px-3 py-1 rounded-lg bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] text-xs font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setComments((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: 'Rejected' } : x)));
                      showToast('Comment rejected.', 'info');
                    }}
                    className="px-3 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[#6b524f] dark:text-[#d9c4c0] text-xs"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Reactions */}
      <div className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white">
          Top reactions
        </h2>
        <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[480px]">
              <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                <tr>
                  <th className="py-2.5 px-4">Post</th>
                  <th className="py-2.5 px-4">Reaction</th>
                  <th className="py-2.5 px-4 text-right">Readers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {TOP_BLOG_REACTIONS.map((row) => (
                  <tr key={`${row.post}-${row.reaction}`}>
                    <td className="py-3 px-4 font-mono text-[11.5px] font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                      {row.post}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#fdf2f4] dark:bg-[#3d0516] text-[#2b0a14] dark:text-[#fbf5f3]">
                        {row.reaction}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2b0a14] dark:text-white">
                      {row.readers}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── System -> Security -> Blocked IPs ──
export function BlockedIpsPage() {
  const { showToast } = useAdmin();
  const [blocked, setBlocked] = useState<BlockedIpItem[]>(INITIAL_BLOCKED_IPS);
  const [allowlist, setAllowlist] = useState<AllowlistIpItem[]>(INITIAL_ALLOWLIST_IPS);

  const [blockIp, setBlockIp] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [blockPermanent, setBlockPermanent] = useState(false);

  const [allowIp, setAllowIp] = useState('');
  const [allowNote, setAllowNote] = useState('');

  const formatNow = () =>
    new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

  const handleBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const ip = blockIp.trim();
    if (!ip) return;
    if (allowlist.some((a) => a.ip === ip)) {
      showToast('This IP is on the allowlist and cannot be blocked.', 'warning');
      return;
    }
    setBlocked((prev) => [
      {
        id: `bi-${Date.now()}`,
        ip,
        source: 'Manual',
        reason: blockReason.trim() || '—',
        expires: blockPermanent ? 'Never' : '24 hours',
        added: formatNow(),
      },
      ...prev,
    ]);
    setBlockIp('');
    setBlockReason('');
    setBlockPermanent(false);
    showToast(`Blocked IP ${ip}.`, 'success');
  };

  const handleAllow = (e: React.FormEvent) => {
    e.preventDefault();
    const ip = allowIp.trim();
    if (!ip) return;
    setAllowlist((prev) => [
      {
        id: `ai-${Date.now()}`,
        ip,
        note: allowNote.trim() || '—',
        added: formatNow(),
      },
      ...prev,
    ]);
    setBlocked((prev) => prev.filter((b) => b.ip !== ip));
    setAllowIp('');
    setAllowNote('');
    showToast(`Added ${ip} to allowlist.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Blocked IPs Section */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5] flex items-center justify-center shrink-0">
            <FiIcon name="ban" size="sm" />
          </span>
          <div>
            <h1 className="font-display text-lg font-bold text-[#2b0a14] dark:text-white leading-tight">
              Blocked IPs
            </h1>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
              IPs are auto-banned for repeated rate-limit violations, attack patterns, and admin-login brute-force.
              Allowlisted IPs can never be auto-banned — add your office IP and monitors first.
            </p>
          </div>
        </div>

        <form onSubmit={handleBlock} className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_auto_auto] gap-2.5 items-center">
          <input
            type="text"
            value={blockIp}
            onChange={(e) => setBlockIp(e.target.value)}
            placeholder="IP address (e.g. 203.0.113.5)"
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
          />
          <input
            type="text"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Reason (optional)"
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#4d3634] dark:text-[#d9c4c0] px-1 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={blockPermanent}
              onChange={(e) => setBlockPermanent(e.target.checked)}
              className="rounded border-[#d9c4c0] text-[#960d32] focus:ring-[#960d32]"
            />
            <span>Permanent</span>
          </label>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#b42318] hover:bg-[#912018] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <FiIcon name="ban" size="xs" />
            <span>Block</span>
          </button>
        </form>

        <div className="overflow-x-auto border border-[#ebdcd9] dark:border-[#4d202b] rounded-xl">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
              <tr>
                <th className="py-2.5 px-4">IP Address</th>
                <th className="py-2.5 px-4">Source</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">Expires</th>
                <th className="py-2.5 px-4">Added</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {blocked.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#8c716d]">
                    No IPs are currently blocked.
                  </td>
                </tr>
              ) : (
                blocked.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#2b0a14] dark:text-white">
                      {row.ip}
                    </td>
                    <td className="py-2.5 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{row.source}</td>
                    <td className="py-2.5 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{row.reason}</td>
                    <td className="py-2.5 px-4 text-[#6b524f] dark:text-[#b39a96]">{row.expires}</td>
                    <td className="py-2.5 px-4 text-[#6b524f] dark:text-[#b39a96]">{row.added}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setBlocked((prev) => prev.filter((x) => x.id !== row.id));
                          showToast(`Unblocked ${row.ip}.`, 'info');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516]"
                      >
                        Unblock
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Allowlist Section */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] flex items-center justify-center shrink-0">
            <FiIcon name="shield-check" size="sm" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#2b0a14] dark:text-white leading-tight">
              Allowlist
            </h2>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
              These IPs are <strong className="text-[#2b0a14] dark:text-white">never</strong> blocked or auto-banned.
              Add the founder/office IP and any uptime monitors here.
            </p>
          </div>
        </div>

        <form onSubmit={handleAllow} className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr_auto] gap-2.5 items-center">
          <input
            type="text"
            value={allowIp}
            onChange={(e) => setAllowIp(e.target.value)}
            placeholder="IP address"
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#17603c]/30"
          />
          <input
            type="text"
            value={allowNote}
            onChange={(e) => setAllowNote(e.target.value)}
            placeholder="Note (e.g. office, UptimeRobot)"
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#17603c]/30"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#17603c] hover:bg-[#124d30] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <FiIcon name="plus" size="xs" />
            <span>Allow</span>
          </button>
        </form>

        <div className="overflow-x-auto border border-[#ebdcd9] dark:border-[#4d202b] rounded-xl">
          <table className="w-full text-left text-xs min-w-[520px]">
            <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
              <tr>
                <th className="py-2.5 px-4">IP Address</th>
                <th className="py-2.5 px-4">Note</th>
                <th className="py-2.5 px-4">Added</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {allowlist.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#8c716d]">
                    No allowlisted IPs yet.
                  </td>
                </tr>
              ) : (
                allowlist.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#2b0a14] dark:text-white">
                      {row.ip}
                    </td>
                    <td className="py-2.5 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{row.note}</td>
                    <td className="py-2.5 px-4 text-[#6b524f] dark:text-[#b39a96]">{row.added}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setAllowlist((prev) => prev.filter((x) => x.id !== row.id));
                          showToast(`Removed ${row.ip} from allowlist.`, 'info');
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#b42318] dark:text-[#fca5a5] hover:bg-[#fde8e6]/60 dark:hover:bg-[#3f1412]/50"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── System -> Security -> Reserved Slugs ──
export function ReservedSlugsPage() {
  const { showToast } = useAdmin();
  const [slugs, setSlugs] = useState<ReservedSlugItem[]>(INITIAL_RESERVED_SLUGS);

  const [checkQuery, setCheckQuery] = useState('');
  const [checkResult, setCheckResult] = useState<{ query: string; takenBy: ReservedSlugItem | null } | null>(null);

  const [newSlug, setNewSlug] = useState('');
  const [kind, setKind] = useState<ReservedSlugItem['kind']>('admin');
  const [reason, setReason] = useState('');
  const [prefix, setPrefix] = useState(false);
  const [premium, setPremium] = useState(false);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const q = checkQuery.trim().toLowerCase().replace(/^\//, '');
    if (!q) return;
    const match =
      slugs.find((s) => (s.prefix ? q.startsWith(s.slug.toLowerCase()) : s.slug.toLowerCase() === q)) || null;
    setCheckResult({ query: q, takenBy: match });
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSlug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!clean) return;
    if (slugs.some((s) => s.slug === clean)) {
      showToast(`"${clean}" is already reserved.`, 'warning');
      return;
    }
    setSlugs((prev) => [
      {
        id: `rs-${Date.now()}`,
        slug: clean,
        kind,
        reason: reason.trim() || `${kind} route reservation`,
        prefix,
        premium: premium || kind === 'premium',
        created: new Intl.DateTimeFormat('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date()),
      },
      ...prev,
    ]);
    setNewSlug('');
    setReason('');
    setPrefix(false);
    setPremium(false);
    showToast(`Reserved slug "/${clean}".`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
          Reserved Slugs
        </h1>
        <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
          Reserve usernames / profile slugs so they can never be claimed by a host. Code-protected routes are listed below.
        </p>
      </div>

      {/* Check a name */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
          Check a name
        </h2>
        <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={checkQuery}
            onChange={(e) => setCheckQuery(e.target.value)}
            placeholder="e.g. admin, my-name"
            className="flex-1 h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
          />
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#960d32]/90 hover:bg-[#960d32] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <FiIcon name="search" size="xs" />
            <span>Check</span>
          </button>
        </form>
        {checkResult && (
          <div
            className={`text-xs px-3 py-2 rounded-lg border ${
              checkResult.takenBy
                ? 'bg-[#fde8e6] dark:bg-[#3f1412] border-[#f8c6c2] dark:border-[#5c1f1c] text-[#b42318] dark:text-[#fca5a5]'
                : 'bg-[#e3f4ea] dark:bg-[#173624] border-[#b7e4c7] dark:border-[#245137] text-[#17603c] dark:text-[#4ade80]'
            }`}
          >
            {checkResult.takenBy ? (
              <>
                <strong className="font-mono">/{checkResult.query}</strong> is reserved ({checkResult.takenBy.kind}):{' '}
                {checkResult.takenBy.reason}.
              </>
            ) : (
              <>
                <strong className="font-mono">/{checkResult.query}</strong> is available for hosts to claim.
              </>
            )}
          </div>
        )}
      </div>

      {/* Reserve a slug */}
      <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
        <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
          Reserve a slug
        </h2>
        <form onSubmit={handleReserve} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
                Slug
              </label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g. support"
                className="w-full h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
                Kind
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as ReservedSlugItem['kind'])}
                className="w-full h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
              >
                <option value="admin">Admin</option>
                <option value="premium">Premium</option>
                <option value="brand">Brand</option>
                <option value="route">System route</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
              Reason
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is this reserved?"
              className="w-full h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1d070e] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-0.5 text-xs text-[#4d3634] dark:text-[#d9c4c0]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefix}
                onChange={(e) => setPrefix(e.target.checked)}
                className="rounded border-[#d9c4c0] text-[#960d32] focus:ring-[#960d32]"
              />
              <span>Prefix match (blocks anything starting with this)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={premium}
                onChange={(e) => setPremium(e.target.checked)}
                className="rounded border-[#d9c4c0] text-[#960d32] focus:ring-[#960d32]"
              />
              <span>Premium (held for assignment)</span>
            </label>
          </div>

          <button
            type="submit"
            className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7d0a29] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <FiIcon name="plus" size="xs" />
            <span>Reserve slug</span>
          </button>
        </form>
      </div>

      {/* Active reservations */}
      <div className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white">
          Active reservations ({slugs.length})
        </h2>
        <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[660px]">
              <thead className="bg-[#fbf5f3] dark:bg-[#1d070e] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
                <tr>
                  <th className="py-2.5 px-4">Slug</th>
                  <th className="py-2.5 px-4">Kind</th>
                  <th className="py-2.5 px-4">Reason</th>
                  <th className="py-2.5 px-4 text-center">Prefix?</th>
                  <th className="py-2.5 px-4 text-center">Premium?</th>
                  <th className="py-2.5 px-4">Created</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {slugs.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                    <td className="py-3 px-4 font-mono font-semibold text-[#2b0a14] dark:text-white">
                      {row.slug}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                          row.kind === 'admin'
                            ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                            : row.kind === 'premium'
                            ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                            : 'bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {row.kind}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{row.reason}</td>
                    <td className="py-3 px-4 text-center text-[#6b524f] dark:text-[#b39a96]">
                      {row.prefix ? 'Yes' : '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-[#2b0a14] dark:text-white">
                      {row.premium ? 'Yes' : '—'}
                    </td>
                    <td className="py-3 px-4 text-[#6b524f] dark:text-[#b39a96]">{row.created}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSlugs((prev) => prev.filter((x) => x.id !== row.id));
                          showToast(`Removed reservation "/${row.slug}".`, 'info');
                        }}
                        aria-label={`Delete ${row.slug}`}
                        className="p-1.5 rounded-lg text-[#8c716d] hover:text-[#b42318] hover:bg-[#fde8e6]/60 dark:hover:bg-[#3f1412]/50 transition-colors"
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
    </div>
  );
}
