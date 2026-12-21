import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { KpiStatCard } from '../components/common/KpiStatCard';

interface SequenceCardItem {
  id: string;
  name: string;
  status: 'Active' | 'Inactive';
  summaryMeta: string;
  description: string;
  steps: { num: number; channel: 'email' | 'whatsapp'; delay: string; subject: string }[];
  stopsOn: string;
}

const INITIAL_COLD_SEQUENCES: SequenceCardItem[] = [
  {
    id: 'cold-1',
    name: 'New Lead nurture',
    status: 'Inactive',
    summaryMeta: '4 steps · email',
    description:
      'Cold lead (event/import/website). SEEDED INACTIVE — real channel is WhatsApp (needs approved AiSensy templates). Email draft kept ready.',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'Bookings without the back-and-forth, {{first_name}}' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'Get paid when they book, {{first_name}}' },
      { num: 3, channel: 'email', delay: '+72h', subject: 'Fewer no-shows, without the follow-ups' },
      { num: 4, channel: 'email', delay: '+120h', subject: 'Want me to set it up with you, {{first_name}}?' },
    ],
    stopsOn: 'reply, convert',
  },
];

const INITIAL_LIFECYCLE_SEQUENCES: SequenceCardItem[] = [
  {
    id: 'lc-1',
    name: 'First booking celebration',
    status: 'Active',
    summaryMeta: '2 steps · email',
    description: 'Host just landed their first paid booking — celebrate + teach booking #2',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'Your first booking, {{first_name}}!' },
      { num: 2, channel: 'email', delay: '+72h', subject: 'How to get booking #2' },
    ],
    stopsOn: 'never',
  },
  {
    id: 'lc-2',
    name: 'Onboarding: add photo',
    status: 'Active',
    summaryMeta: '2 steps · email',
    description: 'Signed up, no profile photo yet — the #1 trust signal.',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'One thing left, {{first_name}} — add your photo' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'A page with a face gets booked' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-3',
    name: 'Onboarding: add service',
    status: 'Active',
    summaryMeta: '2 steps · email',
    description: 'Has photo but no service — nothing to book yet.',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'What should clients book, {{first_name}}?' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'One service is all it takes' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-4',
    name: 'Onboarding: set availability',
    status: 'Active',
    summaryMeta: '2 steps · email',
    description: "Has a service but no availability — clients can't pick a time.",
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'One step to go — add your hours' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'Your booking link is waiting' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-5',
    name: 'Churn-winback',
    status: 'Active',
    summaryMeta: '3 steps · email, whatsapp',
    description: 'Host cancelled a paid subscription — win them back with an offer.',
    steps: [
      { num: 1, channel: 'email', delay: '+24h', subject: 'Sorry to see you go, {{first_name}}' },
      { num: 2, channel: 'whatsapp', delay: '+72h', subject: 'Special re-activation offer for your page' },
      { num: 3, channel: 'email', delay: '+120h', subject: 'What happened? We would love your feedback' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-6',
    name: 'Activated: re-booking',
    status: 'Active',
    summaryMeta: '4 steps · email, whatsapp',
    description: 'Host is live but has zero past bookings — help land the first.',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'Your page is live — share it with 3 people' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'Put your booking link in your Instagram bio' },
      { num: 3, channel: 'whatsapp', delay: '+96h', subject: 'Quick checklist to land your first booking' },
      { num: 4, channel: 'email', delay: '+144h', subject: 'Need a 10-min setup review?' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-7',
    name: 'Signed-up-not-activated',
    status: 'Active',
    summaryMeta: '3 steps · email, whatsapp',
    description: 'Signed up and did not finish onboarding — nudge to go live.',
    steps: [
      { num: 1, channel: 'email', delay: '+12h', subject: 'Finish setting up, {{first_name}}' },
      { num: 2, channel: 'email', delay: '+48h', subject: 'Your booking page takes 2 minutes to complete' },
      { num: 3, channel: 'whatsapp', delay: '+96h', subject: 'Still finishing onboarding? Happy to help' },
    ],
    stopsOn: 'reply, convert',
  },
  {
    id: 'lc-8',
    name: 'Win-back',
    status: 'Active',
    summaryMeta: '2 steps · email',
    description: 'Dormant host who has not logged in for 30+ days.',
    steps: [
      { num: 1, channel: 'email', delay: '+0h', subject: 'We missed you on Meeticulous, {{first_name}}' },
      { num: 2, channel: 'email', delay: '+72h', subject: 'New tools ready on your host page' },
    ],
    stopsOn: 'reply, convert',
  },
];

function SequenceListView({
  title,
  subtitle,
  initialItems,
}: {
  title: string;
  subtitle: string;
  initialItems: SequenceCardItem[];
}) {
  const { showToast, setDrawer, openCardDetail } = useAdmin();
  const [sequences, setSequences] = useState<SequenceCardItem[]>(initialItems);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newChannel, setNewChannel] = useState<'email' | 'whatsapp'>('email');
  const [newStatus, setNewStatus] = useState<'Inactive' | 'Active'>('Inactive');
  const [newFirstSubject, setNewFirstSubject] = useState('Welcome to Meeticulous, {{first_name}}');
  const [newDelay, setNewDelay] = useState('+0h');
  const [stopReply, setStopReply] = useState(true);
  const [stopConvert, setStopConvert] = useState(true);
  const [stopUnsub, setStopUnsub] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [queueArmed, setQueueArmed] = useState(false);

  const activeCount = sequences.filter((s) => s.status === 'Active').length;
  const totalSteps = sequences.reduce((sum, s) => sum + s.steps.length, 0);

  const filteredSequences = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sequences.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.steps.some((st) => st.subject.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [sequences, statusFilter, search]);

  const resetSequenceForm = () => {
    setNewName('');
    setNewDesc('');
    setNewChannel('email');
    setNewStatus('Inactive');
    setNewFirstSubject('Welcome to Meeticulous, {{first_name}}');
    setNewDelay('+0h');
    setStopReply(true);
    setStopConvert(true);
    setStopUnsub(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const stops = [
      stopReply ? 'reply' : null,
      stopConvert ? 'convert' : null,
      stopUnsub ? 'unsubscribe' : null,
    ].filter(Boolean);
    setSequences((prev) => [
      {
        id: `seq-${Date.now()}`,
        name: newName.trim(),
        status: newStatus,
        summaryMeta: `1 step · ${newChannel}`,
        description: newDesc.trim() || 'Custom automated journey.',
        steps: [
          {
            num: 1,
            channel: newChannel,
            delay: newDelay,
            subject: newFirstSubject.trim() || 'Welcome to Meeticulous, {{first_name}}',
          },
        ],
        stopsOn: stops.length > 0 ? stops.join(', ') : 'reply, convert',
      },
      ...prev,
    ]);
    showToast(`Created sequence "${newName.trim()}"`);
    resetSequenceForm();
    setCreating(false);
  };

  const toggleStatus = (id: string) => {
    setSequences((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s
      )
    );
    showToast('Sequence status updated');
  };

  const toggleKillSwitch = () => {
    const next = !queueArmed;
    setQueueArmed(next);
    showToast(
      next
        ? 'CRM Send Queue armed — active sequences can dispatch'
        : 'CRM Send Queue paused — all automated sends held'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            {title}
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleKillSwitch}
            className={`h-9 px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              queueArmed
                ? 'bg-[#e3f4ea] dark:bg-[#173624] border-[#17603c]/30 text-[#17603c] dark:text-[#86efac]'
                : 'bg-white dark:bg-[#240b13] border-[#ebdcd9] dark:border-[#4d202b] text-[#7a0a28] dark:text-[#ff9fb0] hover:border-[#960d32]'
            }`}
          >
            {queueArmed ? (
              <FiIcon name="shield-check" size="xs" />
            ) : (
              <FiIcon name="shield-exclamation" size="xs" />
            )}
            <span>Sending: {queueArmed ? 'On' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <FiIcon name="plus" size="xs" />
            <span>New sequence</span>
          </button>
        </div>
      </div>

      {/* 3-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Total Sequences"
          value={sequences.length}
          icon="paper-plane"
          tone="blue"
          trend={`${totalSteps} steps`}
          trendDirection="up"
          trendLabel="configured touchpoints"
          sparkline="wave"
        />
        <KpiStatCard
          label="Active Journeys"
          value={activeCount}
          icon="play"
          tone="green"
          trend="Running"
          trendDirection="up"
          trendLabel={`${sequences.length - activeCount} paused drafts`}
          sparkline="climb"
        />
        <KpiStatCard
          label="Send Queue Guard"
          value={queueArmed ? 'Armed' : 'Off'}
          icon="shield-trust"
          tone={queueArmed ? 'green' : 'brand'}
          trend={queueArmed ? 'Live dispatch' : 'Dry-run only'}
          trendDirection={queueArmed ? 'up' : 'neutral'}
          trendLabel={queueArmed ? 'scheduled sends enabled' : 'outbound locked'}
          sparkline="steady"
        />
      </div>

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSubmit={handleCreate}
        title="New Message Sequence"
        subtitle="Set up an automatic series of emails or WhatsApp messages."
        icon="paper-plane"
        submitLabel="Save Sequence"
      >
        <div>
          <label className={formLabelClass}>Sequence Name *</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Post-demo check-in"
            className={formInputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Starting Channel</label>
            <select
              value={newChannel}
              onChange={(e) => setNewChannel(e.target.value as 'email' | 'whatsapp')}
              className={formInputClass}
            >
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp (AiSensy)</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Starting Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as 'Inactive' | 'Active')}
              className={formInputClass}
            >
              <option value="Inactive">Draft (Paused)</option>
              <option value="Active">Active (Live)</option>
            </select>
          </div>
        </div>

        <div>
          <label className={formLabelClass}>When should this start? *</label>
          <textarea
            rows={2}
            required
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="e.g. Starts when a new host finishes a demo call"
            className={formTextareaClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <label className={formLabelClass}>First Message Subject / Title</label>
            <input
              type="text"
              value={newFirstSubject}
              onChange={(e) => setNewFirstSubject(e.target.value)}
              placeholder="Welcome to Meeticulous, {{first_name}}"
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>Wait Before Sending</label>
            <select
              value={newDelay}
              onChange={(e) => setNewDelay(e.target.value)}
              className={`${formInputClass} font-mono`}
            >
              <option value="+0h">Right away (+0h)</option>
              <option value="+24h">1 day (+24h)</option>
              <option value="+48h">2 days (+48h)</option>
              <option value="+72h">3 days (+72h)</option>
            </select>
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Stop sending automatically when the person...</label>
          <div className="flex flex-wrap gap-3 pt-1">
            {[
              { label: 'Replies', checked: stopReply, set: setStopReply },
              { label: 'Signs up / Converts', checked: stopConvert, set: setStopConvert },
              { label: 'Unsubscribes', checked: stopUnsub, set: setStopUnsub },
            ].map((opt) => (
              <label
                key={opt.label}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="accent-[#960d32]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </FormModal>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sequences or subject lines..."
            className="w-full h-9 sm:h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter sequences"
          className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['All', 'Active', 'Inactive'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Sequences List */}
      <div className="space-y-3">
        {filteredSequences.length === 0 ? (
          <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-12 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
            No sequences match your filter.
          </div>
        ) : (
          filteredSequences.map((seq) => {
            const isOpen = !!expanded[seq.id];
            return (
              <div
                key={seq.id}
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                        {seq.name}
                      </h2>
                      <button
                        type="button"
                        onClick={() => toggleStatus(seq.id)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                          seq.status === 'Active'
                            ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                            : 'bg-[#f5ecea] text-[#6b524f] dark:bg-[#3a121f] dark:text-[#d9c4c0]'
                        }`}
                      >
                        {seq.status}
                      </button>
                    </div>
                    <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0]">{seq.description}</p>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <div className="font-mono text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">
                      {seq.summaryMeta}
                    </div>
                    <div className="flex items-center gap-2">
                      <DetailsTrigger
                        label="Info"
                        onClick={() =>
                          openCardDetail({
                            title: seq.name,
                            subtitle: title,
                            badge: seq.status,
                            badgeTone: seq.status === 'Active' ? 'green' : 'neutral',
                            icon: 'paper-plane',
                            description: seq.description,
                            fields: [
                              { label: 'Sequence ID', value: seq.id, tone: 'mono' },
                              { label: 'Status', value: seq.status, tone: seq.status === 'Active' ? 'green' : 'default' },
                              { label: 'Steps', value: seq.steps.length, tone: 'mono' },
                              { label: 'Stops On', value: seq.stopsOn, tone: 'default' },
                              { label: 'Summary', value: seq.summaryMeta, tone: 'mono' },
                              {
                                label: 'Queue State',
                                value: queueArmed ? 'On — messages will send' : 'Paused — nothing sent',
                                tone: queueArmed ? 'green' : 'danger',
                              },
                            ],
                            bullets: seq.steps.map(
                              (st) => `Step ${st.num} (${st.channel.toUpperCase()} ${st.delay}): ${st.subject}`
                            ),
                            actionLabel: seq.status === 'Active' ? 'Pause Sequence' : 'Activate Sequence',
                            onAction: () => toggleStatus(seq.id),
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setExpanded((p) => ({ ...p, [seq.id]: !p[seq.id] }))}
                        className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline inline-flex items-center gap-0.5"
                      >
                        <span>{isOpen ? 'Hide flow' : 'View flow'}</span>
                        {isOpen ? (
                          <FiIcon name="angle-small-up" size="xs" />
                        ) : (
                          <FiIcon name="angle-small-down" size="xs" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Compact preview strip when collapsed */}
                {!isOpen && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-[11px] text-[#4d3634] dark:text-[#d9c4c0]">
                    {seq.steps.map((st) => (
                      <div key={st.num} className="inline-flex items-center gap-1.5">
                        <span className="font-mono text-[#8c716d] dark:text-[#b39a96] tabular-nums">
                          {st.num}. {st.channel} {st.delay}
                        </span>
                        <span className="font-medium text-[#2b0a14] dark:text-white">{st.subject}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Expanded Timeline View */}
                {isOpen && (
                  <div className="pt-3 border-t border-[#f5ecea] dark:border-[#3a121f] space-y-3">
                    <div className="space-y-2">
                      {seq.steps.map((st, idx) => (
                        <div
                          key={st.num}
                          className="flex items-start gap-3 p-2.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b]"
                        >
                          <span className="w-6 h-6 rounded-md bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                                {st.delay}
                              </span>
                              <span className="uppercase tracking-wider font-semibold text-[#6b524f] dark:text-[#b39a96]">
                                {st.channel}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-[#2b0a14] dark:text-white mt-0.5">
                              {st.subject}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                      <span className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0]">
                        Queue state:{' '}
                        <strong className="text-[#2b0a14] dark:text-white">
                          {queueArmed ? 'On — messages will be sent' : 'Paused — no messages are sent'}
                        </strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawer({
                              type: 'info',
                              title: seq.name,
                              subtitle: `${seq.summaryMeta} · Stops on: ${seq.stopsOn}`,
                              items: seq.steps.map(
                                (st) => `Step ${st.num} (${st.channel} ${st.delay}): ${st.subject}`
                              ),
                              actionLabel: queueArmed ? 'Send test preview' : 'Turn on sending to test',
                              onAction: () =>
                                showToast(
                                  queueArmed
                                    ? `Test preview queued for "${seq.name}"`
                                    : 'Turn on sending first to run a test'
                                ),
                            })
                          }
                          className="h-7 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
                        >
                          Test step flow
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(seq.id)}
                          className="h-7 px-3 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-[11px] font-semibold"
                        >
                          Set {seq.status === 'Active' ? 'Inactive' : 'Active'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96] pt-0.5">
                  Stops on: <span className="font-mono">{seq.stopsOn}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function ColdSequencesPage() {
  return (
    <SequenceListView
      title="Acquisition Sequences"
      subtitle="Automated follow-ups for new leads. Messages stay safely paused until you turn sending on."
      initialItems={INITIAL_COLD_SEQUENCES}
    />
  );
}

export function LifecycleSequencesPage() {
  return (
    <SequenceListView
      title="Lifecycle Sequences"
      subtitle="Helpful messages after signup — welcome, tips, and check-ins. Nothing sends while sending is paused."
      initialItems={INITIAL_LIFECYCLE_SEQUENCES}
    />
  );
}

interface TemplateItem {
  id: string;
  channel: 'WhatsApp' | 'Email';
  title: string;
  key: string;
  subKey: string;
  detail: string;
}

const INITIAL_TEMPLATES: TemplateItem[] = [
  {
    id: 'wa-1',
    channel: 'WhatsApp',
    title: 'Cold call - Booking link, tracked (WA)',
    key: 'cold_call_link',
    subKey: 'Cold Call Link - Vendor',
    detail: 'Slots: 1.Business name 2.Invite link',
  },
  {
    id: 'wa-2',
    channel: 'WhatsApp',
    title: 'Cold call - Busy → callback reminder (WA)',
    key: 'cold_call_callback',
    subKey: 'Cold Call Callback - Vendor',
    detail: 'Slots: 1.Business name 2.Callback time',
  },
  {
    id: 'wa-3',
    channel: 'WhatsApp',
    title: 'Cold call - Interested → signup link (WA)',
    key: 'cold_call_interested',
    subKey: 'Cold Call Interested - Vendor',
    detail: 'Slots: 1.Business name',
  },
  {
    id: 'wa-4',
    channel: 'WhatsApp',
    title: 'Cold call - No answer → missed call (WA)',
    key: 'cold_call_missed',
    subKey: 'Cold Call Missed - Vendor',
    detail: 'Slots: 1.Business name',
  },
  {
    id: 'wa-5',
    channel: 'WhatsApp',
    title: 'Cold call - Not now → soft nurture (WA)',
    key: 'cold_call_nurture',
    subKey: 'Cold Call Nurture - Vendor',
    detail: 'Slots: 1.Business name',
  },
  {
    id: 'wa-6',
    channel: 'WhatsApp',
    title: 'Cold call - Setup help (interested, not signed up) (WA)',
    key: 'cold_call_setup_help',
    subKey: 'Cold Call Setup Help - Vendor',
    detail: 'Slots: 1.Business name',
  },
  {
    id: 'wa-7',
    channel: 'WhatsApp',
    title: 'Cold call - Wants details → info pack (WA)',
    key: 'cold_call_details',
    subKey: 'Cold Call Details - Vendor',
    detail: 'Slots: 1.Business name',
  },
  {
    id: 'em-1',
    channel: 'Email',
    title: 'Cold call - Busy → callback reminder',
    key: 'cold_call_callback',
    subKey: 'cold_call_callback_email',
    detail: "Subject: I'll call you on {{callback_time}}",
  },
  {
    id: 'em-2',
    channel: 'Email',
    title: 'Cold call - Interested → signup link',
    key: 'cold_call_interested',
    subKey: 'cold_call_interested_email',
    detail: 'Subject: Your booking page — as discussed',
  },
  {
    id: 'em-3',
    channel: 'Email',
    title: 'Cold call - Interested → signup link (tracked set)',
    key: 'cold_call_link',
    subKey: 'cold_call_link_email',
    detail: 'Subject: Your booking page — as discussed',
  },
  {
    id: 'em-4',
    channel: 'Email',
    title: 'Cold call - No answer → missed call',
    key: 'cold_call_missed',
    subKey: 'cold_call_missed_email',
    detail: 'Subject: Tried calling you today',
  },
  {
    id: 'em-5',
    channel: 'Email',
    title: 'Cold call - Not now → soft nurture',
    key: 'cold_call_nurture',
    subKey: 'cold_call_nurture_email',
    detail: "Subject: Whenever you're ready",
  },
  {
    id: 'em-6',
    channel: 'Email',
    title: 'Cold call - Setup help (interested, not signed up)',
    key: 'cold_call_setup_help',
    subKey: 'cold_call_setup_help_email',
    detail: 'Subject: Need a hand setting up your booking page?',
  },
  {
    id: 'em-7',
    channel: 'Email',
    title: 'Cold call - Wants details → info pack',
    key: 'cold_call_details',
    subKey: 'cold_call_details_email',
    detail: 'Subject: Meeticulous — the details you asked for',
  },
  {
    id: 'em-8',
    channel: 'Email',
    title: 'Cold call - Welcome follow-up',
    key: 'cold_call_welcome',
    subKey: 'cold_call_welcome_email',
    detail: 'Subject: Great speaking with you today',
  },
];

export function TemplatesPage() {
  const { showToast, setDrawer } = useAdmin();
  const [templates, setTemplates] = useState<TemplateItem[]>(INITIAL_TEMPLATES);
  const [adding, setAdding] = useState(false);
  const [channel, setChannel] = useState<'WhatsApp' | 'Email'>('WhatsApp');
  const [title, setTitle] = useState('');
  const [key, setKey] = useState('');
  const [subKey, setSubKey] = useState('');
  const [detail, setDetail] = useState('');
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<'All' | 'WhatsApp' | 'Email'>('All');

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (channelFilter !== 'All' && t.channel !== channelFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.key.toLowerCase().includes(q) &&
        !t.subKey.toLowerCase().includes(q) &&
        !t.detail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [templates, channelFilter, search]);

  const waList = filteredTemplates.filter((t) => t.channel === 'WhatsApp');
  const emList = filteredTemplates.filter((t) => t.channel === 'Email');

  const totalWa = templates.filter((t) => t.channel === 'WhatsApp').length;
  const totalEm = templates.filter((t) => t.channel === 'Email').length;

  const resetTemplateForm = () => {
    setChannel('WhatsApp');
    setTitle('');
    setKey('');
    setSubKey('');
    setDetail('');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cleanKey =
      (key.trim() || title.trim())
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'custom_template';
    setTemplates((prev) => [
      {
        id: `tpl-${Date.now()}`,
        channel,
        title: title.trim(),
        key: cleanKey,
        subKey: subKey.trim() || (channel === 'WhatsApp' ? 'Custom Campaign' : `${cleanKey}_email`),
        detail:
          detail.trim() ||
          (channel === 'WhatsApp' ? 'Slots: 1.First name' : `Subject: ${title.trim()}`),
      },
      ...prev,
    ]);
    showToast(`Added template "${title.trim()}"`);
    resetTemplateForm();
    setAdding(false);
  };

  const removeTemplate = (id: string, name: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    showToast(`Removed "${name}"`);
  };

  const openPreview = (item: TemplateItem) => {
    setDrawer({
      type: 'info',
      title: item.title,
      subtitle: `${item.channel} template · ${item.subKey}`,
      items: [
        `Channel: ${item.channel}`,
        `Template Key: ${item.key}`,
        `Campaign / Slug: ${item.subKey}`,
        item.detail,
        item.channel === 'WhatsApp'
          ? 'Status: Approved by WhatsApp Business API (AiSensy)'
          : 'Status: Active HTML email template with variable interpolation',
      ],
      actionLabel: 'Copy Key',
      onAction: () => {
        navigator.clipboard?.writeText(item.key).catch(() => {});
        showToast(`Copied "${item.key}"`);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Message Templates
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Approved WhatsApp templates + reusable emails. Click any card to preview details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/marketing/cold-sequences"
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32] inline-flex items-center"
          >
            Sequences →
          </Link>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <FiIcon name="plus" size="xs" />
            <span>New template</span>
          </button>
        </div>
      </div>

      {/* 3-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Total Templates"
          value={templates.length}
          icon="list-check"
          tone="blue"
          trend="Synced"
          trendDirection="up"
          trendLabel="sales & lifecycle"
          sparkline="wave"
        />
        <KpiStatCard
          label="Approved WhatsApp"
          value={totalWa}
          icon="comment"
          tone="green"
          trend="Verified"
          trendDirection="up"
          trendLabel="AiSensy campaign names"
          sparkline="climb"
        />
        <KpiStatCard
          label="Reusable Emails"
          value={totalEm}
          icon="envelope"
          tone="brand"
          trend="Ready"
          trendDirection="up"
          trendLabel="HTML variable blocks"
          sparkline="steady"
        />
      </div>

      <FormModal
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={handleAdd}
        title="New Message Template"
        subtitle="Save a reusable WhatsApp or email message your team can send anytime."
        icon="document"
        submitLabel="Create Template"
      >
        <div>
          <label className={formLabelClass}>Channel</label>
          <div className="grid grid-cols-2 gap-2">
            {(['WhatsApp', 'Email'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                  channel === ch
                    ? 'bg-[#960d32] text-white border-[#960d32]'
                    : 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Template Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!key) {
                  setKey(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
                }
              }}
              placeholder="e.g. Onboarding nudge"
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>Short Code</label>
            <input
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="onboarding_nudge"
              className={`${formInputClass} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Group / Campaign Label</label>
            <input
              type="text"
              value={subKey}
              onChange={(e) => setSubKey(e.target.value)}
              placeholder={channel === 'WhatsApp' ? 'e.g. Welcome Campaign' : 'e.g. Onboarding'}
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>
              {channel === 'WhatsApp' ? 'Variables / Slots' : 'Email Subject *'}
            </label>
            <input
              type="text"
              required={channel === 'Email'}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={channel === 'WhatsApp' ? 'Slots: 1.First name' : 'Subject: Finish setting up your page'}
              className={formInputClass}
            />
          </div>
        </div>
      </FormModal>

      {/* Search & Segmented Channel Filter */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates, keys, or slots..."
            className="w-full h-9 sm:h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          />
        </div>

        <div
          role="tablist"
          aria-label="Channel filter"
          className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['All', 'WhatsApp', 'Email'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={channelFilter === tab}
              onClick={() => setChannelFilter(tab)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                channelFilter === tab
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp Section */}
      {waList.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] inline-flex items-center justify-center">
              <FiIcon name="comment" size="xs" />
            </span>
            <span>WhatsApp ({waList.length})</span>
          </h2>
          <div className="space-y-2.5">
            {waList.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openPreview(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openPreview(item);
                  }
                }}
                className="card-interactive bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#2b0a14] dark:text-white">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#6b524f] dark:text-[#d9c4c0] bg-[#fbf5f3] dark:bg-[#1b070d] px-2 py-0.5 rounded border border-[#ebdcd9] dark:border-[#4d202b]">
                      {item.key}
                    </span>
                    <span className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">
                      {item.subKey}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1">
                    {item.detail}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-xs font-semibold text-[#17603c] dark:text-[#86efac]">
                    Preview →
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTemplate(item.id, item.title);
                    }}
                    className="text-xs font-medium text-[#b42318] dark:text-[#fca5a5] hover:underline inline-flex items-center gap-1"
                  >
                    <FiIcon name="trash" size="xs" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Email Section */}
      {emList.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] inline-flex items-center justify-center">
              <FiIcon name="envelope" size="xs" />
            </span>
            <span>Email ({emList.length})</span>
          </h2>
          <div className="space-y-2.5">
            {emList.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => openPreview(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openPreview(item);
                  }
                }}
                className="card-interactive bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#2b0a14] dark:text-white">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#6b524f] dark:text-[#d9c4c0] bg-[#fbf5f3] dark:bg-[#1b070d] px-2 py-0.5 rounded border border-[#ebdcd9] dark:border-[#4d202b]">
                      {item.key}
                    </span>
                    <span className="font-mono text-[11px] text-[#8c716d] dark:text-[#b39a96]">
                      {item.subKey}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1">
                    {item.detail}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                    Preview →
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTemplate(item.id, item.title);
                    }}
                    className="text-xs font-medium text-[#b42318] dark:text-[#fca5a5] hover:underline inline-flex items-center gap-1"
                  >
                    <FiIcon name="trash" size="xs" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {filteredTemplates.length === 0 && (
        <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-12 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
          No templates match your search.
        </div>
      )}
    </div>
  );
}


interface NotificationEventItem {
  id: string;
  key: string;
  subtitle: string;
  whatsapp: boolean;
  email: boolean;
  active: boolean;
  campaign: string;
  subject: string;
  testTarget: string;
}

const INITIAL_NOTIF_EVENTS: NotificationEventItem[] = [
  {
    id: 'ev-1',
    key: 'ACCOUNT_ANNIVERSARY',
    subtitle: 'Account Anniversary · modified 16/6/2026, 5:08:36 pm',
    whatsapp: false,
    email: false,
    active: true,
    campaign: '',
    subject: "It's your Meeticulous anniversary!",
    testTarget: '',
  },
  {
    id: 'ev-2',
    key: 'ACCOUNT_PAUSED_BY_USER',
    subtitle: 'Host — paused their own page · modified 10/11/2026, 1:11:02 pm',
    whatsapp: false,
    email: false,
    active: true,
    campaign: '',
    subject: "We'll keep it safe, {{first_name}}",
    testTarget: '',
  },
  {
    id: 'ev-3',
    key: 'AUTH_EMAIL_VERIFICATION',
    subtitle: 'Email Verification · modified 16/6/2026, 5:08:42 pm',
    whatsapp: false,
    email: true,
    active: true,
    campaign: '',
    subject: 'Verify your email address',
    testTarget: '',
  },
];

const DELIVERY_LOGS = [
  { time: '18/12/2026, 10:12:41 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '18/12/2026, 9:11:13 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '18/12/2026, 9:02:02 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '18/12/2026, 8:52:06 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '18/12/2026, 8:37:56 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '18/12/2026, 8:23:39 am', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '17/12/2026, 9:42:33 pm', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '17/12/2026, 8:43:41 pm', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '17/12/2026, 8:16:07 pm', event: 'TITHI_NEEDS_COMMUNITY_NOTE', channel: 'Email', destination: 'team@meeticulous.com', status: 'sent', error: '—' },
  { time: '17/12/2026, 4:41:28 pm', event: 'COMMUNITY_REPLY', channel: 'Email', destination: 'sndatarkar@gmail.com', status: 'sent', error: '—' },
  { time: '17/12/2026, 1:02:25 pm', event: 'AE_PROVIDER_DOWN', channel: 'Email', destination: 'admin', status: 'sent', error: '—' },
];

export function NotificationsSettingsPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [tab, setTab] = useState<'config' | 'events' | 'logs'>('config');
  const [enableWa, setEnableWa] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [connectedNumber, setConnectedNumber] = useState('+15551234567');
  const [webhookUrl, setWebhookUrl] = useState('https://');
  const [events, setEvents] = useState<NotificationEventItem[]>(INITIAL_NOTIF_EVENTS);
  const [eventSearch, setEventSearch] = useState('');
  const [logSearch, setLogSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState('All channels');
  const [statusFilter, setStatusFilter] = useState('All statuses');

  const toggleEventProp = (id: string, prop: 'whatsapp' | 'email' | 'active') => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, [prop]: !ev[prop] } : ev))
    );
  };

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.key.toLowerCase().includes(q) ||
        ev.subtitle.toLowerCase().includes(q) ||
        ev.subject.toLowerCase().includes(q)
    );
  }, [events, eventSearch]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return DELIVERY_LOGS.filter((log) => {
      if (channelFilter !== 'All channels' && log.channel !== channelFilter) return false;
      if (statusFilter !== 'All statuses' && log.status !== statusFilter) return false;
      if (
        q &&
        !log.event.toLowerCase().includes(q) &&
        !log.destination.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [channelFilter, statusFilter, logSearch]);
  const logsPagination = usePagination(filteredLogs, 5, `${channelFilter}|${statusFilter}|${logSearch}`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Notification Settings
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          WhatsApp (AiSensy) + email configuration, event registry and delivery logs.
        </p>
      </div>

      {/* 3-Card Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Configured Events"
          value={events.length}
          icon="bell"
          tone="blue"
          trend={`${events.filter((e) => e.active).length} active`}
          trendDirection="up"
          trendLabel="automation triggers"
          sparkline="steady"
        />
        <KpiStatCard
          label="Deliveries (24h)"
          value={DELIVERY_LOGS.length}
          icon="paper-plane"
          tone="green"
          trend="100% sent"
          trendDirection="up"
          trendLabel="· 0 failed"
          sparkline="climb"
        />
        <KpiStatCard
          label="WhatsApp Gateway"
          value={enableWa ? 'Active' : 'Disabled'}
          icon="comment"
          tone={enableWa ? 'green' : 'brand'}
          trend={enableWa ? 'Connected' : 'Paused'}
          trendDirection={enableWa ? 'up' : 'neutral'}
          trendLabel={connectedNumber}
          sparkline={enableWa ? 'up' : 'flat'}
        />
      </div>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Notification settings sections"
        className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
      >
        {[
          { id: 'config', label: 'AiSensy Configuration' },
          { id: 'events', label: `Events (${events.length})` },
          { id: 'logs', label: `Logs (${DELIVERY_LOGS.length})` },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id as 'config' | 'events' | 'logs')}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'config' && (
        <div className="max-w-xl bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                AiSensy WhatsApp
              </div>
              <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">
                Status: {enableWa ? 'Configured & Enabled' : 'Not configured'}
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#4d3634] dark:text-[#d9c4c0] cursor-pointer">
              <span>Enable WhatsApp</span>
              <input
                type="checkbox"
                checked={enableWa}
                onChange={(e) => setEnableWa(e.target.checked)}
                className="accent-[#960d32] w-4 h-4"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2b0a14] dark:text-white mb-1">
              API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste AiSensy API campaign key"
              className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
            />
            <p className="text-[10px] text-[#8c716d] dark:text-[#b39a96] mt-1">
              Stored server-side only. Shown masked. Paste a new key to replace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#2b0a14] dark:text-white mb-1">
                Connected Number
              </label>
              <input
                type="text"
                value={connectedNumber}
                onChange={(e) => setConnectedNumber(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2b0a14] dark:text-white mb-1">
                Webhook URL
              </label>
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => showToast('AiSensy configuration saved')}
              className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => showToast('Connection test queued')}
              className="h-9 px-4 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
            >
              Test Connection
            </button>
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-3">
          <div className="relative max-w-sm">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
              placeholder="Filter event key or subject..."
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
            />
          </div>

          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-bold text-[#2b0a14] dark:text-white">
                    {ev.key}
                  </div>
                  <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">{ev.subtitle}</div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#4d3634] dark:text-[#d9c4c0]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <span>WhatsApp</span>
                    <input
                      type="checkbox"
                      checked={ev.whatsapp}
                      onChange={() => toggleEventProp(ev.id, 'whatsapp')}
                      className="accent-[#960d32]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <span>Email</span>
                    <input
                      type="checkbox"
                      checked={ev.email}
                      onChange={() => toggleEventProp(ev.id, 'email')}
                      className="accent-[#960d32]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <span>Active</span>
                    <input
                      type="checkbox"
                      checked={ev.active}
                      onChange={() => toggleEventProp(ev.id, 'active')}
                      className="accent-[#960d32]"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-[#8c716d] dark:text-[#b39a96] mb-1">
                    AiSensy Campaign Name
                  </label>
                  <input
                    type="text"
                    value={ev.campaign}
                    onChange={(e) =>
                      setEvents((p) =>
                        p.map((x) => (x.id === ev.id ? { ...x, campaign: e.target.value } : x))
                      )
                    }
                    placeholder="campaign name in AiSensy"
                    className="w-full h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#8c716d] dark:text-[#b39a96] mb-1">
                    Email Subject
                  </label>
                  <input
                    type="text"
                    value={ev.subject}
                    onChange={(e) =>
                      setEvents((p) =>
                        p.map((x) => (x.id === ev.id ? { ...x, subject: e.target.value } : x))
                      )
                    }
                    className="w-full h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={ev.testTarget}
                  onChange={(e) =>
                    setEvents((p) =>
                      p.map((x) => (x.id === ev.id ? { ...x, testTarget: e.target.value } : x))
                    )
                  }
                  placeholder="Phone (919XXXXXXXXX) or email for test"
                  className="flex-1 min-w-[220px] h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => showToast(`Test WhatsApp sent for ${ev.key}`)}
                  className="h-8 px-3 rounded-lg bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac] text-xs font-semibold"
                >
                  Test WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Test Email sent for ${ev.key}`)}
                  className="h-8 px-3 rounded-lg bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0] text-xs font-semibold"
                >
                  Test Email
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search event or destination..."
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d]"
              />
            </div>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>All channels</option>
              <option>Email</option>
              <option>WhatsApp</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>All statuses</option>
              <option>sent</option>
              <option>failed</option>
            </select>
            <button
              type="button"
              onClick={() => showToast('Refreshed notification delivery logs')}
              className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white inline-flex items-center gap-1 hover:border-[#960d32]"
            >
              <FiIcon name="refresh" size="xs" />
              <span>Refresh</span>
            </button>
          </div>

          {/* Mobile Log Cards (< md) */}
          <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {logsPagination.pageItems.map((log, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                onClick={() =>
                  openCardDetail({
                    title: log.event,
                    subtitle: `${log.channel} delivery · ${log.time}`,
                    badge: log.status,
                    badgeTone: log.status === 'sent' ? 'green' : 'danger',
                    icon: 'bell',
                    description: `Notification event ${log.event} dispatched over ${log.channel} to ${log.destination}.`,
                    fields: [
                      { label: 'Event', value: log.event, tone: 'mono' },
                      { label: 'Channel', value: log.channel, tone: 'default' },
                      { label: 'Destination', value: log.destination, tone: 'default' },
                      { label: 'Status', value: log.status, tone: log.status === 'sent' ? 'green' : 'danger' },
                      { label: 'Time', value: log.time, tone: 'mono' },
                      { label: 'Error Detail', value: log.error, tone: log.error === '—' ? 'default' : 'danger' },
                    ],
                    bullets: [
                      log.error === '—'
                            ? 'Delivered with no problems.'
                            : `Delivery issue: ${log.error}`,
                    ],
                    actionLabel: 'Resend event',
                    onAction: () => showToast(`Resent ${log.event} to ${log.destination}`),
                  })
                }
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    openCardDetail({
                      title: log.event,
                      subtitle: `${log.channel} delivery · ${log.time}`,
                      badge: log.status,
                      badgeTone: log.status === 'sent' ? 'green' : 'danger',
                      icon: 'bell',
                      description: `Notification event ${log.event} dispatched over ${log.channel} to ${log.destination}.`,
                      fields: [
                        { label: 'Event', value: log.event, tone: 'mono' },
                        { label: 'Channel', value: log.channel, tone: 'default' },
                        { label: 'Destination', value: log.destination, tone: 'default' },
                        { label: 'Status', value: log.status, tone: log.status === 'sent' ? 'green' : 'danger' },
                        { label: 'Time', value: log.time, tone: 'mono' },
                        { label: 'Error Detail', value: log.error, tone: log.error === '—' ? 'default' : 'danger' },
                      ],
                      bullets: [
                        log.error === '—'
                          ? 'Delivered with no problems.'
                          : `Delivery issue: ${log.error}`,
                      ],
                      actionLabel: 'Resend event',
                      onAction: () => showToast(`Resent ${log.event} to ${log.destination}`),
                    });
                  }
                }}
                className="p-4 flex items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                    {log.event}
                  </div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                    {log.destination} · {log.channel}
                  </div>
                  <div className="font-mono text-[10px] text-[#8c716d] dark:text-[#b39a96]">
                    {log.time}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac] text-[10px] font-semibold shrink-0">
                  {log.status}
                </span>
              </div>
            ))}
          </div>

          {/* Desktop Log Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4">Event</th>
                  <th className="py-2.5 px-4">Channel</th>
                  <th className="py-2.5 px-4">Destination</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {logsPagination.pageItems.map((log, idx) => (
                  <tr
                    key={idx}
                    tabIndex={0}
                    onClick={() =>
                      openCardDetail({
                        title: log.event,
                        subtitle: `${log.channel} delivery · ${log.time}`,
                        badge: log.status,
                        badgeTone: log.status === 'sent' ? 'green' : 'danger',
                        icon: 'bell',
                        description: `Notification event ${log.event} dispatched over ${log.channel} to ${log.destination}.`,
                        fields: [
                          { label: 'Event', value: log.event, tone: 'mono' },
                          { label: 'Channel', value: log.channel, tone: 'default' },
                          { label: 'Destination', value: log.destination, tone: 'default' },
                          { label: 'Status', value: log.status, tone: log.status === 'sent' ? 'green' : 'danger' },
                          { label: 'Time', value: log.time, tone: 'mono' },
                          { label: 'Error Detail', value: log.error, tone: log.error === '—' ? 'default' : 'danger' },
                        ],
                        bullets: [
                          log.error === '—'
                            ? 'Delivered with no problems.'
                            : `Delivery issue: ${log.error}`,
                        ],
                        actionLabel: 'Resend event',
                        onAction: () => showToast(`Resent ${log.event} to ${log.destination}`),
                      })
                    }
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        openCardDetail({
                          title: log.event,
                          subtitle: `${log.channel} delivery · ${log.time}`,
                          badge: log.status,
                          badgeTone: log.status === 'sent' ? 'green' : 'danger',
                          icon: 'bell',
                          description: `Notification event ${log.event} dispatched over ${log.channel} to ${log.destination}.`,
                          fields: [
                            { label: 'Event', value: log.event, tone: 'mono' },
                            { label: 'Channel', value: log.channel, tone: 'default' },
                            { label: 'Destination', value: log.destination, tone: 'default' },
                            { label: 'Status', value: log.status, tone: log.status === 'sent' ? 'green' : 'danger' },
                            { label: 'Time', value: log.time, tone: 'mono' },
                            { label: 'Error Detail', value: log.error, tone: log.error === '—' ? 'default' : 'danger' },
                          ],
                          bullets: [
                            log.error === '—'
                              ? 'Delivered with no problems.'
                              : `Delivery issue: ${log.error}`,
                          ],
                          actionLabel: 'Resend event',
                          onAction: () => showToast(`Resent ${log.event} to ${log.destination}`),
                        });
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono text-[#6b524f] dark:text-[#d9c4c0] tabular-nums whitespace-nowrap">
                      {log.time}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] font-semibold text-[#2b0a14] dark:text-white">
                      {log.event}
                    </td>
                    <td className="py-2.5 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{log.channel}</td>
                    <td className="py-2.5 px-4 text-[#2b0a14] dark:text-white">{log.destination}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac] text-[10px] font-semibold">
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[#8c716d] dark:text-[#b39a96]">{log.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={logsPagination.page}
            pageSize={logsPagination.pageSize}
            totalItems={logsPagination.totalItems}
            totalPages={logsPagination.totalPages}
            onPageChange={logsPagination.setPage}
            onPageSizeChange={logsPagination.setPageSize}
            itemLabel="logs"
          />
        </div>
      )}
    </div>
  );
}

interface BadgeRow {
  id: string;
  name: string;
  category: 'Community' | 'Meeticulous Team';
  type: 'Automatic' | 'Manual';
  status: 'Active' | 'Archived';
  earned: number;
  flags: string;
}

const INITIAL_BADGES: BadgeRow[] = [
  { id: 'b-1', name: '100 Bookings Club', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-2', name: '2 Years on Meeticulous', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-3', name: 'Needs Improvement', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-4', name: '1 Year on Meeticulous', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-5', name: 'Reliable Host', category: 'Community', type: 'Automatic', status: 'Active', earned: 1, flags: '' },
  { id: 'b-6', name: 'Business Email Verified', category: 'Community', type: 'Automatic', status: 'Active', earned: 6, flags: '' },
  { id: 'b-7', name: 'Featured Testimonial', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-8', name: 'Five-Star Host', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-9', name: 'Loved by Regulars', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-10', name: 'Founding Member', category: 'Community', type: 'Automatic', status: 'Active', earned: 0, flags: '' },
  { id: 'b-11', name: 'Google Verified', category: 'Community', type: 'Automatic', status: 'Active', earned: 11, flags: '' },
  { id: 'b-12', name: 'LinkedIn Verified', category: 'Community', type: 'Automatic', status: 'Active', earned: 4, flags: '' },
  { id: 'b-13', name: 'Founding Vendor', category: 'Meeticulous Team', type: 'Manual', status: 'Archived', earned: 1, flags: '' },
  { id: 'b-14', name: 'Top Pick by Meeticulous Team', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 8, flags: '' },
  { id: 'b-15', name: 'Verified Sessions by Meeticulous Team', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 0, flags: '' },
  { id: 'b-16', name: 'Community Champion', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 0, flags: '' },
  { id: 'b-17', name: 'Meeticulous Certified', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 0, flags: '' },
  { id: 'b-18', name: 'Team Member of Meeticulous', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 4, flags: '' },
  { id: 'b-19', name: 'Host of the Month', category: 'Meeticulous Team', type: 'Manual', status: 'Active', earned: 1, flags: '' },
  { id: 'b-20', name: 'Preferred Partner', category: 'Meeticulous Team', type: 'Manual', status: 'Archived', earned: 0, flags: '' },
  { id: 'b-21', name: 'Trusted Professional', category: 'Meeticulous Team', type: 'Manual', status: 'Archived', earned: 0, flags: '' },
  { id: 'b-22', name: 'Rising Star', category: 'Meeticulous Team', type: 'Manual', status: 'Archived', earned: 0, flags: '' },
];

export function BadgesPage() {
  const { hosts, showToast } = useAdmin();
  const [badges, setBadges] = useState<BadgeRow[]>(INITIAL_BADGES);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Automatic' | 'Manual'>('All');
  const [statusFilter, setStatusFilter] = useState<'All statuses' | 'Active' | 'Archived'>('All statuses');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'Community' | 'Meeticulous Team'>('Community');
  const [newType, setNewType] = useState<'Automatic' | 'Manual'>('Manual');
  const [newStatus, setNewStatus] = useState<'Active' | 'Archived'>('Active');
  const [newRule, setNewRule] = useState('');
  const [engineRunning, setEngineRunning] = useState(false);

  const [hostSearch, setHostSearch] = useState('');
  const [selectedHostId, setSelectedHostId] = useState<string>(hosts[0]?.id ?? '');
  const [hostAwards, setHostAwards] = useState<Record<string, string[]>>({
    'h-1': ['b-11', 'b-14'],
    'h-2': ['b-11', 'b-6'],
  });

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return badges.filter((b) => {
      if (typeFilter !== 'All' && b.type !== typeFilter) return false;
      if (statusFilter !== 'All statuses' && b.status !== statusFilter) return false;
      if (q && !b.name.toLowerCase().includes(q) && !b.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [badges, typeFilter, statusFilter, search]);
  const badgesPagination = usePagination(visible, 5, `${typeFilter}|${statusFilter}|${search}`);

  const activeCount = badges.filter((b) => b.status === 'Active').length;
  const totalEarned = badges.reduce((s, b) => s + b.earned, 0);
  const manualCount = badges.filter((b) => b.type === 'Manual').length;

  const matchedHosts = useMemo(() => {
    const q = hostSearch.trim().toLowerCase();
    if (!q) return hosts.slice(0, 5);
    return hosts.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.handle.toLowerCase().includes(q) ||
        h.email.toLowerCase().includes(q)
    );
  }, [hosts, hostSearch]);

  const activeHost = hosts.find((h) => h.id === selectedHostId) ?? matchedHosts[0] ?? null;
  const activeHostBadges = activeHost ? hostAwards[activeHost.id] ?? ['b-11'] : [];

  const toggleArchive = (id: string) => {
    setBadges((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === 'Active' ? 'Archived' : 'Active' } : b
      )
    );
    showToast('Updated badge status');
  };

  const resetBadgeForm = () => {
    setNewName('');
    setNewCategory('Community');
    setNewType('Manual');
    setNewStatus('Active');
    setNewRule('');
  };

  const handleCreateBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setBadges((prev) => [
      {
        id: `b-${Date.now()}`,
        name: newName.trim(),
        category: newCategory,
        type: newType,
        status: newStatus,
        earned: 0,
        flags: newRule.trim(),
      },
      ...prev,
    ]);
    showToast(`Added badge "${newName.trim()}"`);
    resetBadgeForm();
    setCreating(false);
  };

  const runEngine = () => {
    setEngineRunning(true);
    window.setTimeout(() => {
      setEngineRunning(false);
      showToast('Badge evaluation engine finished — rules verified across all hosts');
    }, 550);
  };

  const toggleHostBadge = (hostId: string, badge: BadgeRow) => {
    const current = hostAwards[hostId] ?? ['b-11'];
    const hasIt = current.includes(badge.id);
    const next = hasIt ? current.filter((id) => id !== badge.id) : [...current, badge.id];
    setHostAwards((prev) => ({ ...prev, [hostId]: next }));
    showToast(hasIt ? `Revoked "${badge.name}"` : `Granted "${badge.name}"`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Badges
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Rules-driven host credentialing — all badge logic lives in the database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={runEngine}
            className="h-9 px-3.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32] inline-flex items-center gap-1.5"
          >
            <FiIcon
              name="play"
              size="xs"
              className={`text-[#960d32] dark:text-[#ff9fb0] ${
                engineRunning ? 'animate-spin' : ''
              }`}
            />
            <span>{engineRunning ? 'Evaluating...' : 'Run Engine Now'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FiIcon name="plus" size="xs" />
            <span>New Badge</span>
          </button>
        </div>
      </div>

      {/* 4-Card Badges KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          label="Badge Definitions"
          value={badges.length}
          icon="award"
          tone="blue"
          trend={`${badges.length - manualCount} auto`}
          trendDirection="up"
          trendLabel={`· ${manualCount} manual`}
          sparkline="wave"
        />
        <KpiStatCard
          label="Active Rules"
          value={activeCount}
          icon="check-circle"
          tone="green"
          trend="Live"
          trendDirection="up"
          trendLabel={`${badges.length - activeCount} archived`}
          sparkline="climb"
        />
        <KpiStatCard
          label="Total Grants"
          value={totalEarned}
          icon="star"
          tone="brand"
          trend="Active"
          trendDirection="up"
          trendLabel="on public host pages"
          sparkline="up"
        />
        <KpiStatCard
          label="Manual Awards"
          value={manualCount}
          icon="shield-check"
          tone="amber"
          trend="Curated"
          trendDirection="neutral"
          trendLabel="team overrides"
          sparkline="steady"
        />
      </div>

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSubmit={handleCreateBadge}
        title="New Host Badge"
        subtitle="Create a trust badge that appears on a host's public profile page."
        icon="award"
        submitLabel="Create Badge"
      >
        <div>
          <label className={formLabelClass}>Badge Name *</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Mentor of the Quarter"
            className={formInputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as 'Community' | 'Meeticulous Team')}
              className={formInputClass}
            >
              <option value="Community">Community</option>
              <option value="Meeticulous Team">Meeticulous Team</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>How is it given?</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'Automatic' | 'Manual')}
              className={formInputClass}
            >
              <option value="Manual">Manual (Team picks hosts)</option>
              <option value="Automatic">Automatic (By rules)</option>
            </select>
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Status</label>
          <div className="grid grid-cols-2 gap-2">
            {(['Active', 'Archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setNewStatus(st)}
                className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                  newStatus === st
                    ? 'bg-[#960d32] text-white border-[#960d32]'
                    : 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]'
                }`}
              >
                {st === 'Active' ? 'Active' : 'Archived'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={formLabelClass}>
            {newType === 'Automatic' ? 'Rule to Earn This Badge *' : 'Note / Criteria (Optional)'}
          </label>
          <textarea
            rows={2}
            required={newType === 'Automatic'}
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            placeholder="e.g. Completed 5 verified bookings with a 4.5+ rating"
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      {/* Badges Table Container */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xs">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search badges..."
              className="w-full h-9 sm:h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Badge type filter"
              className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
            >
              {(['All', 'Automatic', 'Manual'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={typeFilter === t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    typeFilter === t
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All statuses' | 'Active' | 'Archived')
              }
              className="h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            >
              <option>All statuses</option>
              <option>Active</option>
              <option>Archived</option>
            </select>
          </div>
        </div>

        {/* Mobile Badges Cards (< md) */}
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {badgesPagination.pageItems.map((badge) => (
            <div key={badge.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <FiIcon name="award" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
                  <span className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                    {badge.name}
                  </span>
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] tabular-nums">
                  {badge.category} · {badge.type} · {badge.earned} earned
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                    badge.status === 'Active'
                      ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                      : 'bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0]'
                  }`}
                >
                  {badge.status}
                </span>
                <button
                  type="button"
                  onClick={() => toggleArchive(badge.id)}
                  className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0]"
                >
                  {badge.status === 'Active' ? 'Archive' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Badges Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <th className="py-2.5 px-5">Badge</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Earned</th>
                <th className="py-2.5 px-4">Flags</th>
                <th className="py-2.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {badgesPagination.pageItems.map((badge) => (
                <tr key={badge.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                  <td className="py-3 px-5 font-medium text-[#2b0a14] dark:text-white">
                    <span className="inline-flex items-center gap-2">
                      <FiIcon name="award" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
                      <span>{badge.name}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{badge.category}</td>
                  <td className="py-3 px-4 text-[#4d3634] dark:text-[#d9c4c0]">{badge.type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        badge.status === 'Active'
                          ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                          : 'bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0]'
                      }`}
                    >
                      {badge.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#2b0a14] dark:text-white">
                    {badge.earned}
                  </td>
                  <td className="py-3 px-4 text-[#8c716d] dark:text-[#b39a96]">{badge.flags || '—'}</td>
                  <td className="py-3 px-5 text-right whitespace-nowrap space-x-3">
                    <button
                      type="button"
                      onClick={() =>
                        setBadges((prev) =>
                          prev.map((b) =>
                            b.id === badge.id
                              ? { ...b, type: b.type === 'Manual' ? 'Automatic' : 'Manual' }
                              : b
                          )
                        )
                      }
                      className="text-xs font-medium text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#2b0a14] dark:hover:text-white"
                    >
                      Switch rule
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleArchive(badge.id)}
                      className={`text-xs font-semibold ${
                        badge.status === 'Active'
                          ? 'text-[#960d32] dark:text-[#ff9fb0]'
                          : 'text-[#17603c] dark:text-[#86efac]'
                      }`}
                    >
                      {badge.status === 'Active' ? 'Archive' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={badgesPagination.page}
          pageSize={badgesPagination.pageSize}
          totalItems={badgesPagination.totalItems}
          totalPages={badgesPagination.totalPages}
          onPageChange={badgesPagination.setPage}
          onPageSizeChange={badgesPagination.setPageSize}
          itemLabel="badges"
        />
      </div>

      {/* Host Badges Lookup */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              Host Badges
            </h2>
            <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
              Select a host to view earned badges and manage manual assignments (manual awards override caps).
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={hostSearch}
              onChange={(e) => setHostSearch(e.target.value)}
              placeholder="Filter host name or handle..."
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Matched Host Selector */}
          <div className="lg:col-span-5 divide-y divide-[#f5ecea] dark:divide-[#3a121f] border border-[#ebdcd9] dark:border-[#4d202b] rounded-lg overflow-hidden">
            {matchedHosts.map((h) => {
              const isSelected = activeHost?.id === h.id;
              const count = (hostAwards[h.id] ?? ['b-11']).length;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelectedHostId(h.id)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#ffe4ea]/70 dark:bg-[#5c0820]/60'
                      : 'hover:bg-[#fbf5f3] dark:hover:bg-[#1b070d]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                      {h.name}
                    </div>
                    <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                      {h.handle}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums shrink-0">
                    {count} {count === 1 ? 'badge' : 'badges'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Badge Grants Editor for Selected Host */}
          {activeHost && (
            <div className="lg:col-span-7 bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#2b0a14] dark:text-white">
                    {activeHost.name} ({activeHost.handle})
                  </div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                    Click any manual or active badge below to grant or revoke
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {badges
                  .filter((b) => b.status === 'Active' && (b.type === 'Manual' || activeHostBadges.includes(b.id)))
                  .map((b) => {
                    const granted = activeHostBadges.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleHostBadge(activeHost.id, b)}
                        className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                          granted
                            ? 'bg-white dark:bg-[#240b13] border-[#960d32] text-[#2b0a14] dark:text-white'
                            : 'bg-white/60 dark:bg-[#240b13]/60 border-[#ebdcd9] dark:border-[#4d202b] text-[#6b524f] dark:text-[#b39a96] hover:border-[#960d32]'
                        }`}
                      >
                        <span className="truncate font-medium">{b.name}</span>
                        {granted ? (
                          <FiIcon name="check" size="xs" className="text-[#17603c] dark:text-[#86efac]" />
                        ) : (
                          <FiIcon name="plus" size="xs" className="text-[#960d32] dark:text-[#ff9fb0]" />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
