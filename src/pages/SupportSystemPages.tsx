import { useEffect, useMemo, useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { HorizontalBarChart } from '../../components/ui/bar-chart';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const SUPPORT_TREND_SERIES = [
  {
    key: 'inbound',
    label: 'Inbound Threads',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [4, 7, 5, 9, 6, 8, 5],
      '30d': [9, 14, 11, 16, 13, 18, 12, 14],
      '90d': [24, 32, 29, 38, 42, 36, 44, 38],
      mtd: [7, 11, 8, 13, 10, 12, 9],
    },
  },
  {
    key: 'resolved',
    label: 'Resolved',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [3, 6, 5, 8, 5, 7, 5],
      '30d': [8, 13, 10, 15, 12, 17, 11, 13],
      '90d': [22, 30, 27, 36, 40, 34, 42, 36],
      mtd: [6, 10, 7, 12, 9, 11, 9],
    },
  },
  {
    key: 'product_caused',
    label: 'Product-caused',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [1, 2, 1, 3, 2, 2, 1],
      '30d': [3, 4, 3, 5, 4, 6, 3, 4],
      '90d': [8, 10, 9, 12, 13, 11, 14, 12],
      mtd: [2, 3, 2, 4, 3, 4, 2],
    },
  },
];

interface TicketMessage {
  sender: 'Host' | 'Admin' | 'Tithi';
  senderEmail?: string;
  text: string;
  time: string;
}

interface InboxTicket {
  id: string;
  overdue: string | null;
  age: string;
  createdAt: string;
  lastActivity: string;
  title: string;
  preview: string;
  host: string;
  requesterName: string;
  requesterEmail: string;
  requesterPlan: 'Starter' | 'PRO' | 'Guest';
  channel: 'Email' | 'Tithi Chat' | 'Dashboard';
  priority: 'Urgent' | 'High' | 'Normal';
  team: 'Support' | 'Billing' | 'Trust & Safety';
  newCount?: number;
  status: 'open' | 'waiting' | 'resolved';
  mine?: boolean;
  thread: TicketMessage[];
}

const INITIAL_TICKETS: InboxTicket[] = [
  {
    id: 'SUP-77998C',
    overdue: 'Overdue 214h 35m',
    age: '214h 35m ago',
    createdAt: '10 Dec 2026, 03:48 PM',
    lastActivity: '10 Dec 2026, 04:02 PM',
    title: 'Want to know more about Meeticulous Pro plan payouts',
    preview: 'Hi team, I wanted to understand how payout schedules work on the Pro plan and whether GST is handled automatically.',
    host: 'Shubham',
    requesterName: 'Shubham Kulkarni',
    requesterEmail: 'shubham.k@meeticulous-host.in',
    requesterPlan: 'Starter',
    channel: 'Email',
    priority: 'Urgent',
    team: 'Support',
    newCount: 1,
    status: 'open',
    mine: true,
    thread: [
      {
        sender: 'Host',
        senderEmail: 'shubham.k@meeticulous-host.in',
        text: 'Hi team, I wanted to know more about Meeticulous Pro plan payouts. How quickly are completed appointments settled to my bank account, and is GST automatically backed out of the platform fee?',
        time: '10 Dec, 03:48 PM',
      },
    ],
  },
  {
    id: 'SUP-55BAAB',
    overdue: 'Overdue 181h 40m',
    age: '181h 40m ago',
    createdAt: '11 Dec 2026, 12:43 PM',
    lastActivity: '11 Dec 2026, 12:45 PM',
    title: 'I have a few bookings — can you tell me my schedule?',
    preview: 'Hey Tithi, can you share my upcoming booking schedule for this week along with guest emails?',
    host: 'Shubham',
    requesterName: 'Shubham Kulkarni',
    requesterEmail: 'shubham.k@meeticulous-host.in',
    requesterPlan: 'PRO',
    channel: 'Tithi Chat',
    priority: 'Urgent',
    team: 'Support',
    newCount: 3,
    status: 'open',
    mine: true,
    thread: [
      {
        sender: 'Host',
        senderEmail: 'shubham.k@meeticulous-host.in',
        text: 'Hey Tithi, can you tell me my booking schedule for the next 7 days? I want to double-check my afternoon calls before blocking off Friday.',
        time: '11 Dec, 12:43 PM',
      },
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: 'I am passing this over to our human support team so they can verify your upcoming slots and email you the full schedule right away.',
        time: '11 Dec, 12:45 PM',
      },
    ],
  },
  {
    id: 'SUP-3564A7',
    overdue: null,
    age: '214h 27m ago',
    createdAt: '10 Dec 2026, 03:56 PM',
    lastActivity: '10 Dec 2026, 03:56 PM',
    title: 'New host inquiry — getting started with calendar sync',
    preview: 'New topic started. Ask away — Tithi replies instantly, and our team steps in if you need a hand.',
    host: 'Unassigned',
    requesterName: 'Riya Verma',
    requesterEmail: 'riya.verma@studio-coach.in',
    requesterPlan: 'Starter',
    channel: 'Dashboard',
    priority: 'Normal',
    team: 'Support',
    status: 'open',
    thread: [
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: 'New topic started. Ask away — Tithi replies instantly, and our team steps in if needed.',
        time: '10 Dec, 03:56 PM',
      },
      {
        sender: 'Host',
        senderEmail: 'riya.verma@studio-coach.in',
        text: 'Hi, I connected Google Calendar yesterday. Does it automatically block recurring busy slots?',
        time: '10 Dec, 04:01 PM',
      },
    ],
  },
  {
    id: 'SUP-887EDF',
    overdue: null,
    age: '475h 42m ago',
    createdAt: '29 Nov 2026, 06:41 AM',
    lastActivity: '29 Nov 2026, 06:55 AM',
    title: 'Question about GST invoice and monthly plan renewal',
    preview: "Hey! I'm Tithi. Ask me about booking a service, payments, plans, or your monthly billing invoice.",
    host: 'Unassigned',
    requesterName: 'Arjun Nair',
    requesterEmail: 'arjun.nair@designmentor.in',
    requesterPlan: 'PRO',
    channel: 'Email',
    priority: 'High',
    team: 'Billing',
    newCount: 1,
    status: 'open',
    thread: [
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: "Hey! I'm Tithi. Ask me about booking a service, payments, plans, or calendar sync.",
        time: '29 Nov, 06:41 AM',
      },
      {
        sender: 'Host',
        senderEmail: 'arjun.nair@designmentor.in',
        text: 'Could you share a GST-ready invoice for my last PRO subscription renewal so my accountant can record it?',
        time: '29 Nov, 06:55 AM',
      },
    ],
  },
  {
    id: 'SUP-AF1AB6',
    overdue: null,
    age: '499h 59m ago',
    createdAt: '28 Nov 2026, 06:24 AM',
    lastActivity: '28 Nov 2026, 06:24 AM',
    title: 'Setting up custom pricing for 1:1 mentoring calls',
    preview: 'New topic started. Ask away — Tithi replies instantly, and our team can assist with custom session setup.',
    host: 'Unassigned',
    requesterName: 'Kavya Sharma',
    requesterEmail: 'kavya.sharma@careerlift.in',
    requesterPlan: 'Starter',
    channel: 'Tithi Chat',
    priority: 'Normal',
    team: 'Support',
    status: 'open',
    thread: [
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: 'New topic started. Ask away — Tithi replies instantly.',
        time: '28 Nov, 06:24 AM',
      },
    ],
  },
  {
    id: 'SUP-D819868',
    overdue: null,
    age: '499h 51m ago',
    createdAt: '28 Nov 2026, 06:32 AM',
    lastActivity: '28 Nov 2026, 06:40 AM',
    title: 'Account verification document review follow-up',
    preview: 'Uploaded PAN and bank passbook photo for host verification — checking when the badge goes live.',
    host: 'Unassigned',
    requesterName: 'Devansh Mehta',
    requesterEmail: 'devansh.mehta@finadvisor.in',
    requesterPlan: 'Starter',
    channel: 'Email',
    priority: 'High',
    team: 'Trust & Safety',
    status: 'open',
    thread: [
      {
        sender: 'Host',
        senderEmail: 'devansh.mehta@finadvisor.in',
        text: 'Hi Trust & Safety team, I uploaded my KYC documents earlier today. Could you confirm if everything is legible and ready to approve?',
        time: '28 Nov, 06:32 AM',
      },
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: 'New topic started. Our verification team has received your note and will update your status soon.',
        time: '28 Nov, 06:40 AM',
      },
    ],
  },
  {
    id: 'SUP-7D3F23',
    overdue: null,
    age: '499h 57m ago',
    createdAt: '28 Nov 2026, 06:26 AM',
    lastActivity: '28 Nov 2026, 07:10 AM',
    title: 'Free plan active listing — upgrade benefits',
    preview: "You're a host on the free plan with an active listing — nice work getting set up!",
    host: 'Unassigned',
    requesterName: 'Meera Joshi',
    requesterEmail: 'meera@wellnessbymeera.in',
    requesterPlan: 'Starter',
    channel: 'Tithi Chat',
    priority: 'Normal',
    team: 'Support',
    newCount: 3,
    status: 'waiting',
    thread: [
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: "You're a host on the free plan with an active listing — nice work getting set up! Let us know if you'd like a quick walkthrough of PRO perks.",
        time: '28 Nov, 06:26 AM',
      },
    ],
  },
  {
    id: 'SUP-D98C03',
    overdue: null,
    age: '793h 41m ago',
    createdAt: '16 Nov 2026, 01:42 AM',
    lastActivity: '16 Nov 2026, 02:15 AM',
    title: 'Linking bank account for Razorpay payouts',
    preview: "You're welcome. Once that payout account is linked and verified, settlements will run automatically.",
    host: 'Unassigned',
    requesterName: 'Siddharth Rao',
    requesterEmail: 'siddharth.rao@techprep.in',
    requesterPlan: 'PRO',
    channel: 'Email',
    priority: 'Normal',
    team: 'Billing',
    newCount: 6,
    status: 'waiting',
    thread: [
      {
        sender: 'Host',
        senderEmail: 'siddharth.rao@techprep.in',
        text: 'Thanks for guiding me through the IFSC verification step! I will update the account details tonight.',
        time: '16 Nov, 01:42 AM',
      },
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: "You're welcome. Get that payout linked and you're golden — settlements will run automatically after verification.",
        time: '16 Nov, 02:15 AM',
      },
    ],
  },
  {
    id: 'SUP-E9B828',
    overdue: null,
    age: '793h 44m ago',
    createdAt: '16 Nov 2026, 01:39 AM',
    lastActivity: '16 Nov 2026, 01:39 AM',
    title: 'Guest reschedule policy and cancellation window',
    preview: 'New topic started. Ask away — Tithi replies instantly with your reschedule and refund settings.',
    host: 'Unassigned',
    requesterName: 'Anjali Menon',
    requesterEmail: 'anjali.menon@mindfulwork.in',
    requesterPlan: 'Guest',
    channel: 'Dashboard',
    priority: 'Normal',
    team: 'Support',
    status: 'open',
    thread: [
      {
        sender: 'Tithi',
        senderEmail: 'tithi@meeticulous.com',
        text: 'New topic started. Ask away — Tithi replies instantly.',
        time: '16 Nov, 01:39 AM',
      },
    ],
  },
];

const QUICK_REPLIES = [
  'Thanks for reaching out! I am checking this for you now and will follow up shortly.',
  'Your upcoming payout and booking schedule have been verified — everything looks on track.',
  'We have updated your ticket details. Please reply if you need anything else.',
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function SupportInboxPage() {
  const { showToast } = useAdmin();
  const [tickets, setTickets] = useState<InboxTicket[]>(INITIAL_TICKETS);
  const [tab, setTab] = useState<'My inbox' | 'Unassigned' | 'All open' | 'Waiting' | 'Resolved'>('All open');
  const [teamFilter, setTeamFilter] = useState('All teams');
  const [search, setSearch] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  useBodyScrollLock(Boolean(activeTicketId));
  const [replyDraft, setReplyDraft] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (tab === 'My inbox' && !(t.mine && t.status !== 'resolved')) return false;
      if (tab === 'Unassigned' && !(t.host === 'Unassigned' && t.status !== 'resolved')) return false;
      if (tab === 'All open' && t.status === 'resolved') return false;
      if (tab === 'Waiting' && t.status !== 'waiting') return false;
      if (tab === 'Resolved' && t.status !== 'resolved') return false;
      if (teamFilter !== 'All teams' && t.team !== teamFilter) return false;
      if (
        q &&
        !t.id.toLowerCase().includes(q) &&
        !t.title.toLowerCase().includes(q) &&
        !t.preview.toLowerCase().includes(q) &&
        !t.host.toLowerCase().includes(q) &&
        !t.requesterName.toLowerCase().includes(q) &&
        !t.requesterEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, tab, teamFilter, search]);

  const activeTicket = tickets.find((t) => t.id === activeTicketId) ?? null;
  const activeVisibleIndex = activeTicket ? visible.findIndex((t) => t.id === activeTicket.id) : -1;

  useEffect(() => {
    if (!activeTicketId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTicketId(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTicketId]);

  const openCount = tickets.filter((t) => t.status !== 'resolved').length;
  const slaBreachCount = tickets.filter((t) => !!t.overdue && t.status !== 'resolved').length;
  const unassignedCount = tickets.filter((t) => t.host === 'Unassigned' && t.status !== 'resolved').length;
  const resolvedCount = tickets.filter((t) => t.status === 'resolved').length;

  const handleOpenMail = (ticket: InboxTicket) => {
    setActiveTicketId(ticket.id);
    setReplyDraft('');
  };

  const handleClaimTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((x) => (x.id === id ? { ...x, host: 'Zeeshan Sheikh', mine: true } : x))
    );
    showToast(`Assigned conversation ${id} to Zeeshan Sheikh`, 'success');
  };

  const handleClaimOrView = (ticket: InboxTicket) => {
    if (ticket.host === 'Unassigned') {
      handleClaimTicket(ticket.id);
    }
    handleOpenMail(ticket);
  };

  const handleNavigateTicket = (delta: number) => {
    if (visible.length === 0 || activeVisibleIndex === -1) return;
    const nextIdx = (activeVisibleIndex + delta + visible.length) % visible.length;
    setActiveTicketId(visible[nextIdx].id);
    setReplyDraft('');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyDraft.trim()) {
      showToast('Please enter a reply message first', 'error');
      return;
    }
    const text = replyDraft.trim();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              preview: text,
              overdue: null,
              newCount: undefined,
              status: 'waiting',
              lastActivity: 'Just now',
              thread: [
                ...t.thread,
                {
                  sender: 'Admin',
                  senderEmail: 'mohammadzeeshansheikh0@gmail.com',
                  text,
                  time: 'Just now',
                },
              ],
            }
          : t
      )
    );
    setReplyDraft('');
    showToast(`Reply sent to ${activeTicket.requesterName} (${activeTicket.id})`, 'success');
  };

  const updateTeam = (id: string, team: InboxTicket['team']) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, team } : t)));
    showToast(`Assigned ${id} to ${team}`, 'info');
  };

  const resolveTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((x) =>
        x.id === id
          ? { ...x, status: 'resolved', overdue: null, newCount: undefined, lastActivity: 'Just now' }
          : x
      )
    );
    showToast(`Marked ${id} as resolved`, 'success');
  };

  const reopenTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: 'open', lastActivity: 'Just now' } : x))
    );
    showToast(`Reopened conversation ${id}`, 'info');
  };

  const copyTicketId = (id: string) => {
    try {
      navigator.clipboard?.writeText(id);
    } catch {
      // ignore clipboard errors
    }
    showToast(`Copied ticket ID ${id}`, 'info');
  };

  const statusStyle = (status: InboxTicket['status']) => {
    if (status === 'resolved') {
      return 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac] border-[#b7e4c7] dark:border-[#1f4f33]';
    }
    if (status === 'waiting') {
      return 'bg-[#fef3c7] text-[#92400e] dark:bg-[#3f2c0b] dark:text-[#fcd34d] border-[#fde68a] dark:border-[#78350f]';
    }
    return 'bg-[#fdf2f4] text-[#960d32] dark:bg-[#3d0516] dark:text-[#ff9fb0] border-[#f5c2cd] dark:border-[#5c1a2a]';
  };

  const statusLabel = (status: InboxTicket['status']) =>
    status === 'resolved' ? 'Resolved' : status === 'waiting' ? 'Waiting on reply' : 'Open';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Support Inbox
        </h1>
        <p className="text-xs sm:text-[13px] text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          Click any message card to open the full email thread, sender details, and reply tools.
        </p>
      </div>

      {/* 4-Card SLA & Queue KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          label="Open Threads"
          value={openCount}
          icon="inbox"
          tone="blue"
          trend={openCount > 0 ? `${openCount} active` : 'Clear'}
          trendDirection="neutral"
          trendLabel="across all queues"
          sparkline="wave"
        />
        <KpiStatCard
          label="Breaching SLA (>4h)"
          value={slaBreachCount}
          icon="triangle-warning"
          tone={slaBreachCount > 0 ? 'danger' : 'green'}
          trend={slaBreachCount > 0 ? 'Needs reply' : 'On track'}
          trendDirection={slaBreachCount > 0 ? 'down' : 'up'}
          trendLabel="4h first-reply target"
          sparkline={slaBreachCount > 0 ? 'dip' : 'steady'}
          highlight={slaBreachCount > 0}
        />
        <KpiStatCard
          label="Unassigned"
          value={unassignedCount}
          icon="clock"
          tone="amber"
          trend={unassignedCount > 0 ? 'Waiting' : '0 pending'}
          trendDirection="neutral"
          trendLabel="awaiting agent claim"
          sparkline="steady"
        />
        <KpiStatCard
          label="Resolved"
          value={resolvedCount}
          icon="check-circle"
          tone="green"
          trend="Closed"
          trendDirection="up"
          trendLabel="this session"
          sparkline="climb"
        />
      </div>

      {/* Toolbar: Segmented Tabs + Search + Team Filter */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Inbox queue views"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['My inbox', 'Unassigned', 'All open', 'Waiting', 'Resolved'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                if (tab !== t) {
                  setTab(t);
                  showToast(`Showing inbox: ${t}`, 'info');
                }
              }}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === t
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] sm:w-64">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, sender, email..."
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
            />
          </div>

          <select
            value={teamFilter}
            onChange={(e) => {
              setTeamFilter(e.target.value);
              showToast(`Filtered team: ${e.target.value}`, 'info');
            }}
            aria-label="Filter by team"
            className="h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          >
            <option>All teams</option>
            <option>Support</option>
            <option>Billing</option>
            <option>Trust & Safety</option>
          </select>
        </div>
      </div>

      {/* SLA Banner */}
      {slaBreachCount > 0 && (
        <div className="px-4 py-3 rounded-xl bg-[#ffe4ea]/60 dark:bg-[#5c0820]/30 border border-[#f5c2cd] dark:border-[#7a0a28] text-xs font-medium text-[#b42318] dark:text-[#fca5a5] flex items-center gap-2">
          <FiIcon name="triangle-warning" size="md" />
          <span className="tabular-nums">
            {slaBreachCount} {slaBreachCount === 1 ? 'conversation' : 'conversations'} breaching SLA — waiting 4h+ for a reply.
          </span>
        </div>
      )}

      {/* Balanced Mail Cards Grid */}
      {visible.length === 0 ? (
        <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-6 text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-xl bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
            <FiIcon name="inbox" size="md" />
          </div>
          <p className="text-sm font-semibold text-[#2b0a14] dark:text-white">
            No conversations in this queue
          </p>
          <p className="text-xs text-[#8c716d] dark:text-[#b39a96]">
            Try switching tabs or clearing your search filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {visible.map((t) => {
            const selected = activeTicketId === t.id;
            return (
              <div
                key={t.id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpenMail(t)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenMail(t);
                  }
                }}
                className={`group bg-white dark:bg-[#240b13] rounded-2xl border p-5 min-h-[224px] flex flex-col justify-between gap-4 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 ${
                  selected
                    ? 'border-[#960d32] ring-1 ring-[#960d32]'
                    : 'border-[#ebdcd9] dark:border-[#4d202b]'
                }`}
              >
                {/* Top Header Row: ID + SLA / Status + Age */}
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                        {t.id}
                      </span>
                      {t.overdue ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#fde8e6] text-[#b42318] dark:bg-[#3f1412] dark:text-[#fca5a5] text-[10px] font-semibold whitespace-nowrap">
                          {t.overdue}
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold whitespace-nowrap ${statusStyle(
                            t.status
                          )}`}
                        >
                          {statusLabel(t.status)}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10.5px] text-[#8c716d] dark:text-[#b39a96] tabular-nums whitespace-nowrap shrink-0">
                      {t.age}
                    </span>
                  </div>

                  {/* Sender Row */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#fdf2f4] dark:bg-[#3d0516] border border-[#f5c2cd] dark:border-[#5c1a2a] text-[#960d32] dark:text-[#ff9fb0] text-[11px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(t.requesterName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                        {t.requesterName}
                      </div>
                      <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                        {t.requesterEmail}
                      </div>
                    </div>
                    {t.newCount && (
                      <span className="px-2 py-0.5 rounded-md bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac] text-[10.5px] font-semibold shrink-0 tabular-nums">
                        {t.newCount} new
                      </span>
                    )}
                  </div>

                  {/* Subject & Message Preview */}
                  <div className="space-y-1.5">
                    <h3 className="text-[13.5px] font-bold leading-snug text-[#2b0a14] dark:text-white line-clamp-2">
                      {t.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#6b524f] dark:text-[#d9c4c0] line-clamp-2">
                      {t.preview}
                    </p>
                  </div>
                </div>

                {/* Footer Row: Team & Assignee + Action */}
                <div className="pt-3.5 border-t border-[#f5ecea] dark:border-[#3a121f] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[11px] min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0] font-medium whitespace-nowrap shrink-0">
                      {t.team}
                    </span>
                    <span className="text-[#8c716d] dark:text-[#b39a96] truncate">
                      {t.host}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClaimOrView(t);
                    }}
                    className={`h-8 px-3.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      t.host === 'Unassigned'
                        ? 'bg-[#960d32] hover:bg-[#7a0a28] text-white'
                        : 'border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] text-[#2b0a14] dark:text-white hover:border-[#960d32]'
                    }`}
                  >
                    {t.host === 'Unassigned' ? 'Open & claim' : 'Open mail'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Centered Mail Reader & Details Card Modal */}
      {activeTicket && (
        <div
          className="card-detail-backdrop fixed inset-0 z-50 bg-[#2b0a14]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 lg:p-8"
          onClick={() => setActiveTicketId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mail-card-subject"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-detail-modal w-full max-w-5xl max-h-[88vh] bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Modal Top Bar */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/70 dark:bg-[#1b070d]/60 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="envelope" size="md" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#960d32] dark:text-[#ff9fb0]">
                      {activeTicket.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold ${statusStyle(
                        activeTicket.status
                      )}`}
                    >
                      {statusLabel(activeTicket.status)}
                    </span>
                    {activeTicket.overdue && (
                      <span className="px-2 py-0.5 rounded-md bg-[#fde8e6] text-[#b42318] dark:bg-[#3f1412] dark:text-[#fca5a5] text-[10.5px] font-semibold">
                        {activeTicket.overdue}
                      </span>
                    )}
                  </div>
                  <h2
                    id="mail-card-subject"
                    className="font-display text-base sm:text-lg font-bold text-[#2b0a14] dark:text-white truncate mt-0.5"
                  >
                    {activeTicket.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {visible.length > 1 && (
                  <div className="hidden sm:flex items-center gap-1 mr-1">
                    <button
                      type="button"
                      onClick={() => handleNavigateTicket(-1)}
                      aria-label="Previous email"
                      title="Previous email"
                      className="h-8 w-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32] flex items-center justify-center transition-colors"
                    >
                      <FiIcon name="angle-small-left" size="md" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigateTicket(1)}
                      aria-label="Next email"
                      title="Next email"
                      className="h-8 w-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32] flex items-center justify-center transition-colors"
                    >
                      <FiIcon name="angle-small-right" size="md" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTicketId(null)}
                  aria-label="Close email card"
                  className="h-8 w-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] flex items-center justify-center transition-colors"
                >
                  <FiIcon name="cross-small" size="md" />
                </button>
              </div>
            </div>

            {/* Two-Column Mail Reader Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Email Header + Conversation Thread + Reply Composer */}
              <div className="lg:col-span-8 flex flex-col min-h-0 lg:border-r border-[#ebdcd9] dark:border-[#4d202b]">
                {/* Sender / Recipient Header Strip */}
                <div className="px-5 sm:px-6 py-4 border-b border-[#f5ecea] dark:border-[#3a121f] flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#960d32] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {getInitials(activeTicket.requesterName)}
                    </span>
                    <div className="min-w-0 text-xs">
                      <div className="font-semibold text-[#2b0a14] dark:text-white flex flex-wrap items-center gap-1.5">
                        <span>{activeTicket.requesterName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[10px] font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                          {activeTicket.requesterPlan}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                        From: {activeTicket.requesterEmail} · To: {activeTicket.team} Team
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-[#8c716d] dark:text-[#b39a96] whitespace-nowrap">
                    {activeTicket.createdAt}
                  </div>
                </div>

                {/* Scrollable Message Thread */}
                <div className="flex-1 lg:overflow-y-auto overscroll-contain px-5 sm:px-6 py-5 space-y-4">
                  {activeTicket.thread.map((msg, i) => {
                    const isAdmin = msg.sender === 'Admin';
                    const isBot = msg.sender === 'Tithi';
                    return (
                      <div
                        key={i}
                        className={`rounded-2xl p-4 border text-xs leading-relaxed ${
                          isAdmin
                            ? 'bg-[#fdf2f4] dark:bg-[#3d0516]/65 border-[#f5c2cd] dark:border-[#7a0a28] ml-0 sm:ml-8'
                            : isBot
                            ? 'bg-[#fbf5f3] dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] mr-0 sm:mr-8'
                            : 'bg-white dark:bg-[#2a0c15] border-[#ebdcd9] dark:border-[#4d202b] mr-0 sm:mr-8 shadow-2xs'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#ebdcd9]/60 dark:border-[#4d202b]/60">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                isAdmin
                                  ? 'bg-[#960d32] text-white'
                                  : isBot
                                  ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                                  : 'bg-[#f5ecea] text-[#2b0a14] dark:bg-[#3a121f] dark:text-white'
                              }`}
                            >
                              {isAdmin ? 'Z' : isBot ? 'T' : getInitials(activeTicket.requesterName)}
                            </span>
                            <span className="font-semibold text-[#2b0a14] dark:text-white">
                              {isAdmin ? 'Zeeshan Sheikh (You)' : isBot ? 'Tithi Assistant' : activeTicket.requesterName}
                            </span>
                            {msg.senderEmail && (
                              <span className="hidden sm:inline text-[11px] text-[#8c716d] dark:text-[#b39a96] truncate">
                                &lt;{msg.senderEmail}&gt;
                              </span>
                            )}
                          </div>
                          <span className="text-[10.5px] font-mono text-[#8c716d] dark:text-[#b39a96] whitespace-nowrap">
                            {msg.time}
                          </span>
                        </div>
                        <p className="text-[#2b0a14] dark:text-[#fbf5f3] whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Composer */}
                <form
                  onSubmit={handleSendReply}
                  className="px-5 sm:px-6 py-4 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/70 dark:bg-[#1b070d]/60 space-y-2.5 shrink-0"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10.5px] font-semibold text-[#8c716d] dark:text-[#b39a96] mr-1">
                      Quick replies:
                    </span>
                    {QUICK_REPLIES.map((qr, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setReplyDraft(qr);
                          showToast('Quick reply added to box', 'info');
                        }}
                        className="px-2 py-1 rounded-md bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-[10.5px] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]/60 hover:text-[#960d32] dark:hover:text-[#ff9fb0] transition-colors"
                      >
                        {idx === 0 ? 'Checking now' : idx === 1 ? 'Schedule verified' : 'Ticket updated'}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder={`Reply to ${activeTicket.requesterName} (${activeTicket.requesterEmail})...`}
                    className="w-full p-3 rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 resize-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">
                      Replying as <strong className="text-[#2b0a14] dark:text-white">Zeeshan Sheikh</strong>
                    </span>
                    <button
                      type="submit"
                      className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FiIcon name="paper-plane" size="xs" />
                      <span>Send Reply</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Conversation Details Sidebar */}
              <div className="lg:col-span-4 lg:overflow-y-auto overscroll-contain p-5 sm:p-6 bg-[#fbf5f3]/50 dark:bg-[#1b070d]/40 space-y-5 text-xs">
                <div>
                  <h3 className="text-xs font-bold text-[#2b0a14] dark:text-white mb-3">
                    Email & Ticket Details
                  </h3>
                  <div className="rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Ticket ID</span>
                      <button
                        type="button"
                        onClick={() => copyTicketId(activeTicket.id)}
                        className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline inline-flex items-center gap-1"
                        title="Copy Ticket ID"
                      >
                        <span>{activeTicket.id}</span>
                        <FiIcon name="copy" size="xs" />
                      </button>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Channel</span>
                      <span className="font-semibold text-[#2b0a14] dark:text-white">
                        {activeTicket.channel}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Priority</span>
                      <span
                        className={`font-semibold ${
                          activeTicket.priority === 'Urgent'
                            ? 'text-[#b42318] dark:text-[#fca5a5]'
                            : activeTicket.priority === 'High'
                            ? 'text-[#92400e] dark:text-[#fcd34d]'
                            : 'text-[#2b0a14] dark:text-white'
                        }`}
                      >
                        {activeTicket.priority}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Assigned to</span>
                      <span className="font-semibold text-[#2b0a14] dark:text-white truncate">
                        {activeTicket.host}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Messages</span>
                      <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                        {activeTicket.thread.length}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Unread</span>
                      <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                        {activeTicket.newCount ?? 0}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">Last activity</span>
                      <span className="font-mono text-[11px] text-[#2b0a14] dark:text-white">
                        {activeTicket.lastActivity}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[#6b524f] dark:text-[#b39a96]">SLA status</span>
                      <span
                        className={`font-semibold text-[11px] ${
                          activeTicket.overdue
                            ? 'text-[#b42318] dark:text-[#fca5a5]'
                            : 'text-[#17603c] dark:text-[#86efac]'
                        }`}
                      >
                        {activeTicket.overdue ? 'Overdue (>4h)' : 'On track'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Team Selector */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="mail-card-team"
                    className="block text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0]"
                  >
                    Route to Team
                  </label>
                  <select
                    id="mail-card-team"
                    value={activeTicket.team}
                    onChange={(e) => updateTeam(activeTicket.id, e.target.value as InboxTicket['team'])}
                    className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#2b0a14] dark:text-white"
                  >
                    <option>Support</option>
                    <option>Billing</option>
                    <option>Trust & Safety</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  {activeTicket.host === 'Unassigned' && (
                    <button
                      type="button"
                      onClick={() => handleClaimTicket(activeTicket.id)}
                      className="w-full h-9 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FiIcon name="user-check" size="xs" />
                      <span>Claim Conversation</span>
                    </button>
                  )}

                  {activeTicket.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => resolveTicket(activeTicket.id)}
                      className="w-full h-9 rounded-xl bg-[#17603c] hover:bg-[#114a2e] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FiIcon name="check-circle" size="xs" />
                      <span>Mark Resolved</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => reopenTicket(activeTicket.id)}
                      className="w-full h-9 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] hover:border-[#960d32] text-[#2b0a14] dark:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FiIcon name="rotate-left" size="xs" />
                      <span>Reopen Conversation</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTicketId(null)}
                    className="w-full h-9 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] text-[#4d3634] dark:text-[#d9c4c0] text-xs font-medium transition-colors"
                  >
                    Close Mail Card
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DisputesPage() {
  const [filter, setFilter] = useState<'Open' | 'Resolved' | 'All'>('All');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Disputes
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          Review reported bookings, hold host payouts, and resolve.
        </p>
      </div>

      {/* 4-Card Dispute KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          label="Open Disputes"
          value={3}
          icon="triangle-warning"
          tone="amber"
          trend="3 active"
          trendDirection="down"
          trendLabel="awaiting resolution"
          sparkline="steady"
        />
        <KpiStatCard
          label="Held Payouts"
          value="₹1,798.00"
          icon="indian-rupee-sign"
          tone="brand"
          trend="₹1,798 held"
          trendDirection="neutral"
          trendLabel="escrow reserve on holds"
          sparkline="flat"
        />
        <KpiStatCard
          label="Resolved (All-Time)"
          value={2}
          icon="check-circle"
          tone="blue"
          trend="2 claims"
          trendDirection="up"
          trendLabel="Razorpay & booking claims"
          sparkline="steady"
        />
        <KpiStatCard
          label="Chargeback Rate"
          value="0.2%"
          icon="shield-trust"
          tone="green"
          trend="Healthy"
          trendDirection="up"
          trendLabel="target < 0.5%"
          sparkline="flat"
        />
      </div>

      <div
        role="tablist"
        aria-label="Disputes status filter"
        className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
      >
        {(['Open', 'Resolved', 'All'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1 rounded-md transition-colors whitespace-nowrap ${
              filter === tab
                ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {(() => {
        const DISPUTES = [
          { id: 'DSP-401', booking: 'bk-102', host: 'Shubham Datarkar', guest: 'Rohan Kulkarni', reason: 'Host joined 15 min late', amount: '₹100.00', status: 'Open', date: '20 Dec 2026' },
          { id: 'DSP-402', booking: 'bk-103', host: 'Shubham Datarkar', guest: 'Neha Verma', reason: 'Session rescheduled twice', amount: '₹699.00', status: 'Open', date: '19 Dec 2026' },
          { id: 'DSP-403', booking: 'bk-104', host: 'Aastha Nikhare', guest: 'Kabir Mehta', reason: 'Razorpay duplicate debit claim', amount: '₹999.00', status: 'Open', date: '17 Dec 2026' },
          { id: 'DSP-404', booking: 'bk-106', host: 'Aastha Nikhare', guest: 'Siddharth Rao', reason: 'Recording link unavailable', amount: '₹499.00', status: 'Resolved', date: '12 Dec 2026' },
          { id: 'DSP-405', booking: 'bk-108', host: 'Mohammad Zeeshan Sheikh', guest: 'Vikram Patel', reason: 'Scope mismatch refund request', amount: '₹750.00', status: 'Resolved', date: '05 Dec 2026' },
        ];
        const rows = filter === 'All' ? DISPUTES : DISPUTES.filter((d) => d.status === filter);
        return (
          <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                  <tr>
                    <th className="px-5 py-2.5">Dispute ID</th>
                    <th className="px-5 py-2.5">Host / Guest</th>
                    <th className="px-5 py-2.5">Reason</th>
                    <th className="px-5 py-2.5 text-right">Amount</th>
                    <th className="px-5 py-2.5">Status</th>
                    <th className="px-5 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                  {rows.map((d) => (
                    <tr key={d.id} className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40">
                      <td className="px-5 py-3 font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                        {d.id}
                        <span className="block text-[10px] text-[#8c716d]">{d.booking}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-semibold text-[#2b0a14] dark:text-white">{d.host}</div>
                        <div className="text-[11px] text-[#8c716d]">Guest: {d.guest}</div>
                      </td>
                      <td className="px-5 py-3 text-[#4d3634] dark:text-[#d9c4c0]">{d.reason}</td>
                      <td className="px-5 py-3 font-mono font-bold text-right text-[#2b0a14] dark:text-white">{d.amount}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            d.status === 'Open'
                              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24]'
                              : 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{d.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

interface ReviewRow {
  id: string;
  reviewer: string;
  handle: string;
  direction: string;
  rating: number;
  comment: string;
  note?: string;
  status: 'Visible' | 'Hidden';
  date: string;
}

const INITIAL_REVIEWS: ReviewRow[] = [
  {
    id: 'r-1',
    reviewer: 'Shubham Datarkar',
    handle: '@sndatarkar',
    direction: 'Host → Guest: Sakshi Milmile',
    rating: 5,
    comment: '— no comment —',
    status: 'Visible',
    date: '11 Dec 2026',
  },
  {
    id: 'r-2',
    reviewer: 'Shubham Datarkar',
    handle: '@sndatarkar',
    direction: 'Host → Guest: Arjun Mehta',
    rating: 5,
    comment: '— no comment —',
    status: 'Visible',
    date: '1 Dec 2026',
  },
  {
    id: 'r-3',
    reviewer: 'Mohini Daf',
    handle: '@mohinidaf5-pfzi',
    direction: 'Host → Guest: Meera Iyer',
    rating: 5,
    comment: '— no comment —',
    status: 'Visible',
    date: '28 Nov 2026',
  },
  {
    id: 'r-4',
    reviewer: 'Mohini Daf',
    handle: '@mohinidaf5-pfzi',
    direction: 'Host → Guest: Kabir Shaikh',
    rating: 5,
    comment: '— no comment —',
    status: 'Visible',
    date: '28 Nov 2026',
  },
  {
    id: 'r-5',
    reviewer: 'Kabir Shaikh',
    handle: '@kabir',
    direction: 'Guest → Host: Shubham Datarkar',
    rating: 5,
    comment: 'Got the one answer I had been stuck on for weeks.',
    note: 'Note: seed review (@demo.meeticulous.test reviewer) hidden 2026-12-10; launch readiness PO',
    status: 'Hidden',
    date: '19 Nov 2026',
  },
  {
    id: 'r-6',
    reviewer: 'Kabir Shaikh',
    handle: '@kabir',
    direction: 'Guest → Host: Aastha Nikhare',
    rating: 5,
    comment: 'Good session — follow-up notes arrived the same day.',
    note: 'Note: seed review (@demo.meeticulous.test reviewer) hidden 2026-12-10; launch readiness PO',
    status: 'Hidden',
    date: '19 Nov 2026',
  },
  {
    id: 'r-7',
    reviewer: 'Kabir Shaikh',
    handle: '@kabir',
    direction: 'Guest → Host: Meeticulous Team',
    rating: 5,
    comment: 'Practical, specific, zero fluff. Booking again.',
    note: 'Note: seed review hidden 2026-12-10; launch readiness PO',
    status: 'Hidden',
    date: '19 Nov 2026',
  },
];

export function ReviewsModerationPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [reviews, setReviews] = useState<ReviewRow[]>(INITIAL_REVIEWS);
  const [statusTab, setStatusTab] = useState<'All' | 'Flagged' | 'Visible' | 'Hidden'>('All');
  const [direction, setDirection] = useState('All directions');
  const [ratingFilter, setRatingFilter] = useState('Any rating');
  const [search, setSearch] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusTab === 'Visible' && r.status !== 'Visible') return false;
      if (statusTab === 'Hidden' && r.status !== 'Hidden') return false;
      if (statusTab === 'Flagged') return false;
      if (direction === 'Host → Guest' && !r.direction.startsWith('Host → Guest')) return false;
      if (direction === 'Guest → Host' && !r.direction.startsWith('Guest → Host')) return false;
      if (ratingFilter === '5 stars' && r.rating !== 5) return false;
      if (
        q &&
        !r.reviewer.toLowerCase().includes(q) &&
        !r.comment.toLowerCase().includes(q) &&
        !r.direction.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, statusTab, direction, ratingFilter, search]);
  const reviewsPagination = usePagination(
    visible,
    5,
    `${statusTab}|${direction}|${ratingFilter}|${search}`
  );

  const visibleCount = reviews.filter((r) => r.status === 'Visible').length;
  const hiddenCount = reviews.filter((r) => r.status === 'Hidden').length;

  const toggleReviewStatus = (id: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'Visible' ? 'Hidden' : 'Visible' } : r
      )
    );
    showToast('Review visibility updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Reviews Moderation
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            19 reviews across the platform. Moderate comments and audit seed reviews.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Review status tabs"
          className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['All', 'Flagged', 'Visible', 'Hidden'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusTab === tab}
              onClick={() => setStatusTab(tab)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                statusTab === tab
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Card Rating KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          label="Platform Rating"
          value="5.0 ★"
          icon="star"
          tone="amber"
          trend="100% 5-star"
          trendDirection="up"
          trendLabel="across verified sessions"
          sparkline="climb"
        />
        <KpiStatCard
          label="Total Platform Reviews"
          value={19}
          icon="comment"
          tone="blue"
          trend={`${reviews.length} loaded`}
          trendDirection="up"
          trendLabel="latest review records"
          sparkline="up"
        />
        <KpiStatCard
          label="Visible Publicly"
          value={visibleCount}
          icon="eye"
          tone="green"
          trend="Published"
          trendDirection="up"
          trendLabel="live on booking pages"
          sparkline="steady"
        />
        <KpiStatCard
          label="Hidden / Seeded"
          value={hiddenCount}
          icon="shield-exclamation"
          tone="neutral"
          trend="Suppressed"
          trendDirection="neutral"
          trendLabel="launch-readiness filtered"
          sparkline="flat"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={direction}
          onChange={(e) => setDirection(e.target.value)}
          className="h-9 px-3 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
        >
          <option>All directions</option>
          <option>Host → Guest</option>
          <option>Guest → Host</option>
        </select>
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
        >
          <option>Any rating</option>
          <option>5 stars</option>
        </select>
        <div className="relative">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviewer or comment..."
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          />
        </div>
      </div>

      {/* Reviews Responsive Container */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {/* Mobile Review Cards (< md) */}
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {visible.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
              No reviews match the selected filters.
            </div>
          ) : (
            reviewsPagination.pageItems.map((rev) => (
              <div
                key={rev.id}
                role="button"
                tabIndex={0}
                onClick={() =>
                  openCardDetail({
                    title: `${rev.reviewer}`,
                    subtitle: `${rev.handle} · ${rev.direction}`,
                    badge: rev.status,
                    badgeTone: rev.status === 'Visible' ? 'green' : 'danger',
                    icon: 'star',
                    metricValue: `${rev.rating}/5`,
                    metricCaption: `Posted on ${rev.date}`,
                    description: rev.comment,
                    fields: [
                      { label: 'Reviewer', value: rev.reviewer, tone: 'default' },
                      { label: 'Handle', value: rev.handle, tone: 'mono' },
                      { label: 'Direction', value: rev.direction, tone: 'default' },
                      { label: 'Rating', value: `${rev.rating} / 5 stars`, tone: 'brand' },
                      { label: 'Status', value: rev.status, tone: rev.status === 'Visible' ? 'green' : 'danger' },
                      { label: 'Date', value: rev.date, tone: 'mono' },
                    ],
                    bullets: [rev.comment, ...(rev.note ? [rev.note] : [])],
                    actionLabel: rev.status === 'Visible' ? 'Hide review' : 'Restore visibility',
                    onAction: () => toggleReviewStatus(rev.id),
                  })
                }
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    openCardDetail({
                      title: `${rev.reviewer}`,
                      subtitle: `${rev.handle} · ${rev.direction}`,
                      badge: rev.status,
                      badgeTone: rev.status === 'Visible' ? 'green' : 'danger',
                      icon: 'star',
                      metricValue: `${rev.rating}/5`,
                      metricCaption: `Posted on ${rev.date}`,
                      description: rev.comment,
                      fields: [
                        { label: 'Reviewer', value: rev.reviewer, tone: 'default' },
                        { label: 'Handle', value: rev.handle, tone: 'mono' },
                        { label: 'Direction', value: rev.direction, tone: 'default' },
                        { label: 'Rating', value: `${rev.rating} / 5 stars`, tone: 'brand' },
                        { label: 'Status', value: rev.status, tone: rev.status === 'Visible' ? 'green' : 'danger' },
                        { label: 'Date', value: rev.date, tone: 'mono' },
                      ],
                      bullets: [rev.comment, ...(rev.note ? [rev.note] : [])],
                      actionLabel: rev.status === 'Visible' ? 'Hide review' : 'Restore visibility',
                      onAction: () => toggleReviewStatus(rev.id),
                    });
                  }
                }}
                className="p-4 space-y-2 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                      {rev.reviewer}
                    </div>
                    <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">{rev.direction}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleReviewStatus(rev.id);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                      rev.status === 'Visible'
                        ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                        : 'bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0]'
                    }`}
                  >
                    {rev.status}
                  </button>
                </div>
                <p className="text-xs text-[#4d3634] dark:text-[#d9c4c0]">{rev.comment}</p>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-0.5 text-[#960d32] dark:text-[#ff9fb0]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <FiIcon key={i} name="star" size="xs" />
                    ))}
                  </span>
                  <span className="font-mono text-[#8c716d] dark:text-[#b39a96] tabular-nums">
                    {rev.date}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Reviews Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <th className="py-2.5 px-5">Reviewer</th>
                <th className="py-2.5 px-4">Rating</th>
                <th className="py-2.5 px-4">Comment</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#8c716d] dark:text-[#b39a96]">
                    No reviews match the selected filters.
                  </td>
                </tr>
              ) : (
                reviewsPagination.pageItems.map((rev) => (
                  <tr
                    key={rev.id}
                    tabIndex={0}
                    onClick={() =>
                      openCardDetail({
                        title: `${rev.reviewer}`,
                        subtitle: `${rev.handle} · ${rev.direction}`,
                        badge: rev.status,
                        badgeTone: rev.status === 'Visible' ? 'green' : 'danger',
                        icon: 'star',
                        metricValue: `${rev.rating}/5`,
                        metricCaption: `Posted on ${rev.date}`,
                        description: rev.comment,
                        fields: [
                          { label: 'Reviewer', value: rev.reviewer, tone: 'default' },
                          { label: 'Handle', value: rev.handle, tone: 'mono' },
                          { label: 'Direction', value: rev.direction, tone: 'default' },
                          { label: 'Rating', value: `${rev.rating} / 5 stars`, tone: 'brand' },
                          { label: 'Status', value: rev.status, tone: rev.status === 'Visible' ? 'green' : 'danger' },
                          { label: 'Date', value: rev.date, tone: 'mono' },
                        ],
                        bullets: [rev.comment, ...(rev.note ? [rev.note] : [])],
                        actionLabel: rev.status === 'Visible' ? 'Hide review' : 'Restore visibility',
                        onAction: () => toggleReviewStatus(rev.id),
                      })
                    }
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        openCardDetail({
                          title: `${rev.reviewer}`,
                          subtitle: `${rev.handle} · ${rev.direction}`,
                          badge: rev.status,
                          badgeTone: rev.status === 'Visible' ? 'green' : 'danger',
                          icon: 'star',
                          metricValue: `${rev.rating}/5`,
                          metricCaption: `Posted on ${rev.date}`,
                          description: rev.comment,
                          fields: [
                            { label: 'Reviewer', value: rev.reviewer, tone: 'default' },
                            { label: 'Handle', value: rev.handle, tone: 'mono' },
                            { label: 'Direction', value: rev.direction, tone: 'default' },
                            { label: 'Rating', value: `${rev.rating} / 5 stars`, tone: 'brand' },
                            { label: 'Status', value: rev.status, tone: rev.status === 'Visible' ? 'green' : 'danger' },
                            { label: 'Date', value: rev.date, tone: 'mono' },
                          ],
                          bullets: [rev.comment, ...(rev.note ? [rev.note] : [])],
                          actionLabel: rev.status === 'Visible' ? 'Hide review' : 'Restore visibility',
                          onAction: () => toggleReviewStatus(rev.id),
                        });
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[#2b0a14] dark:text-white">{rev.reviewer}</div>
                      <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">{rev.handle}</div>
                      <div className="text-[10px] text-[#8c716d] dark:text-[#b39a96]">{rev.direction}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-0.5 text-[#960d32] dark:text-[#ff9fb0]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <FiIcon key={i} name="star" size="xs" />
                        ))}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="text-[#2b0a14] dark:text-white">{rev.comment}</div>
                      {rev.note && (
                        <div className="text-[10px] text-[#960d32] dark:text-[#ff9fb0] mt-0.5">
                          {rev.note}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleReviewStatus(rev.id);
                        }}
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold ${
                          rev.status === 'Visible'
                            ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                            : 'bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {rev.status}
                      </button>
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-[#6b524f] dark:text-[#d9c4c0] tabular-nums whitespace-nowrap">
                      {rev.date}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={reviewsPagination.page}
          pageSize={reviewsPagination.pageSize}
          totalItems={reviewsPagination.totalItems}
          totalPages={reviewsPagination.totalPages}
          onPageChange={reviewsPagination.setPage}
          onPageSizeChange={reviewsPagination.setPageSize}
          itemLabel="reviews"
        />
      </div>
    </div>
  );
}

interface FeedbackItem {
  id: string;
  host: string;
  category: 'Product' | 'Payouts' | 'Calendar Sync';
  note: string;
  status: 'New' | 'Reviewed' | 'Actioned';
  date: string;
}

export function HostFeedbackPage() {
  const { hosts, showToast } = useAdmin();
  const [items, setItems] = useState<FeedbackItem[]>([
    { id: 'fb-1', host: 'Aastha Nikhare', category: 'Calendar Sync', note: 'Allow connecting a secondary Google Workspace calendar for weekend cohorts.', status: 'New', date: '21 Dec 2026' },
    { id: 'fb-2', host: 'Diksha Karpe', category: 'Product', note: 'Bulk upload cover thumbnails for digital template bundles would save a lot of time.', status: 'Reviewed', date: '19 Dec 2026' },
    { id: 'fb-3', host: 'Shruti Hinge', category: 'Payouts', note: 'Instant payout breakdown PDF per booking makes monthly tax filing way easier.', status: 'Actioned', date: '17 Dec 2026' },
    { id: 'fb-4', host: 'Sakshi Milmile', category: 'Product', note: 'Add custom coupon expiry reminders sent automatically 48h before end date.', status: 'New', date: '15 Dec 2026' },
    { id: 'fb-5', host: 'Shubham Datarkar', category: 'Payouts', note: 'Show estimated TDS deduction preview directly inside payout request modal.', status: 'Reviewed', date: '12 Dec 2026' },
  ]);
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [hostName, setHostName] = useState('');
  const [category, setCategory] = useState<FeedbackItem['category']>('Product');
  const [initialStatus, setInitialStatus] = useState<'New' | 'Reviewed'>('New');
  const [note, setNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'All statuses' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All categories' && item.category !== categoryFilter) return false;
      if (
        q &&
        !item.host.toLowerCase().includes(q) &&
        !item.note.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, statusFilter, categoryFilter, search]);

  const resetFeedbackForm = () => {
    setHostName('');
    setCategory('Product');
    setInitialStatus('New');
    setNote('');
  };

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostName.trim() || !note.trim()) return;
    setItems((prev) => [
      {
        id: `fb-${Date.now()}`,
        host: hostName.trim(),
        category,
        note: note.trim(),
        status: initialStatus,
        date: '19 Dec 2026',
      },
      ...prev,
    ]);
    showToast(`Logged feedback from ${hostName.trim()}`);
    resetFeedbackForm();
    setCreating(false);
  };

  const advanceStatus = (id: string) => {
    setItems((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        const next: FeedbackItem['status'] =
          x.status === 'New' ? 'Reviewed' : x.status === 'Reviewed' ? 'Actioned' : 'Actioned';
        return { ...x, status: next };
      })
    );
    showToast('Updated feedback triage status');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Host Feedback
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Direct product requests and UX feedback logged by hosts from their workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <FiIcon name="plus" size="xs" />
          <span>Log host feedback</span>
        </button>
      </div>

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSubmit={handleLog}
        title="Log Host Feedback"
        subtitle="Record an idea, request, or issue shared by a host so the team can follow up."
        icon="comment"
        submitLabel="Save Feedback"
      >
        <div>
          <label className={formLabelClass}>Host Name *</label>
          <input
            type="text"
            required
            list="feedback-host-suggestions"
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            placeholder="Start typing a host name..."
            className={formInputClass}
          />
          <datalist id="feedback-host-suggestions">
            {hosts.map((h) => (
              <option key={h.id} value={h.name} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Topic / Area</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackItem['category'])}
              className={formInputClass}
            >
              <option>Product</option>
              <option>Payouts</option>
              <option>Calendar Sync</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Status</label>
            <select
              value={initialStatus}
              onChange={(e) => setInitialStatus(e.target.value as 'New' | 'Reviewed')}
              className={formInputClass}
            >
              <option value="New">New</option>
              <option value="Reviewed">Reviewed</option>
            </select>
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Feedback Summary *</label>
          <textarea
            rows={4}
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What did the host ask for or suggest?"
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search host feedback..."
            className="w-full h-9 sm:h-8 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          >
            <option>All categories</option>
            <option>Product</option>
            <option>Payouts</option>
            <option>Calendar Sync</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          >
            <option>All statuses</option>
            <option>New</option>
            <option>Reviewed</option>
            <option>Actioned</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-14 px-4 text-center space-y-2">
          <div className="w-10 h-10 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#960d32] dark:text-[#ff9fb0] mx-auto flex items-center justify-center">
            <FiIcon name="comment" size="lg" />
          </div>
          <div className="text-sm font-bold text-[#2b0a14] dark:text-white">No feedback.</div>
          <p className="text-xs text-[#8c716d] dark:text-[#b39a96]">
            New feedback submitted from the Host Dashboard or logged by support will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#2b0a14] dark:text-white">{item.host}</span>
                  <span className="px-2 py-0.5 rounded bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[10px] font-medium text-[#4d3634] dark:text-[#d9c4c0]">
                    {item.category}
                  </span>
                  <span className="font-mono text-[10px] text-[#8c716d] dark:text-[#b39a96]">
                    {item.date}
                  </span>
                </div>
                <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0]">{item.note}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                    item.status === 'Actioned'
                      ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                      : 'bg-[#ffe4ea] text-[#960d32] dark:bg-[#5c0820] dark:text-[#ff9fb0]'
                  }`}
                >
                  {item.status}
                </span>
                {item.status !== 'Actioned' && (
                  <button
                    type="button"
                    onClick={() => advanceStatus(item.id)}
                    className="h-7 px-2.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
                  >
                    Mark {item.status === 'New' ? 'Reviewed' : 'Actioned'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const DOC_BARS = [
  { name: 'booking-a-service.md', count: 185 },
  { name: 'availability-and-google-calen...', count: 78 },
  { name: 'creating-and-managing-servi...', count: 67 },
  { name: 'your-profile-and-email-prefer...', count: 62 },
  { name: 'becoming-a-host.md', count: 58 },
  { name: 'troubleshooting-and-errors.md', count: 52 },
  { name: 'signing-in-with-your-phone...', count: 48 },
  { name: 'reschedule-or-cancel.md', count: 11 },
  { name: 'reminders-notifications-and...', count: 11 },
  { name: 'feature-overview.md', count: 8 },
  { name: 'refunds-and-failed-payments...', count: 3 },
  { name: 'why-am-i-not-getting-bookin...', count: 2 },
  { name: 'online-appointments-and-the...', count: 2 },
  { name: 'community', count: 2 },
  { name: 'whats-not-supported-yet.md', count: 2 },
  { name: 'what-is-meeticulous.md', count: 2 },
  { name: 'getting-paid.md', count: 1 },
  { name: 'plans-and-upgrading.md', count: 1 },
  { name: 'pricing-and-commission.md', count: 1 },
];

interface GapItem {
  id: string;
  question: string;
  askedCount: number;
  lastAsked: string;
  draftAnswer: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  active: boolean;
}

const INITIAL_GAPS: GapItem[] = [
  {
    id: 'gap-1',
    question: 'When does Razorpay settle weekend bookings to my bank account?',
    askedCount: 9,
    lastAsked: '2h ago',
    draftAnswer: '',
  },
  {
    id: 'gap-2',
    question: 'Can I connect two separate Google Calendars for conflict checks?',
    askedCount: 6,
    lastAsked: '5h ago',
    draftAnswer: '',
  },
  {
    id: 'gap-3',
    question: 'How do I pause bookings without losing my custom handle?',
    askedCount: 4,
    lastAsked: '1d ago',
    draftAnswer: '',
  },
];

const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How much commission does Starter plan charge?',
    answer: 'Starter charges a 9% platform fee per settled paid booking, plus GST where applicable.',
    active: true,
  },
  {
    id: 'faq-2',
    question: 'How do I verify my host KYC?',
    answer: 'Open Host Dashboard → Payout Settings and submit your PAN and bank account details.',
    active: true,
  },
  {
    id: 'faq-3',
    question: 'Can guests reschedule without cancelling?',
    answer: 'Yes, guests can pick a new open slot up to 12 hours prior using their confirmation email link.',
    active: true,
  },
];

export function TithiSupportPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [tab, setTab] = useState<'Stats' | 'Needs Answer' | 'FAQs' | 'Auto-saved' | 'Escalations' | 'Hours & holidays'>('Stats');
  const [gaps, setGaps] = useState<GapItem[]>(INITIAL_GAPS);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [supportHoursActive, setSupportHoursActive] = useState(true);

  const kpis = [
    { label: 'Total Answers', value: '136', sub: 'last 30 days', icon: 'comment' },
    { label: 'Solved without AI', value: '13.2%', sub: 'greetings + FAQs + reused', icon: 'check-circle' },
    { label: 'Used AI', value: '54.4%', sub: 'the goal: shrink this', icon: 'sparkles' },
    { label: 'Reused Answers', value: '0%', sub: '0 saved', icon: 'refresh' },
    { label: 'Via FAQs', value: '3.7%', sub: `${faqs.filter((f) => f.active).length} live FAQs`, icon: 'list-check' },
    { label: 'Sent to Human', value: '32.4%', sub: '48 open', icon: 'users' },
    { label: 'Greetings', value: '9.6%', sub: 'hi, thanks, etc.', icon: 'envelope' },
    { label: 'Open Gaps', value: String(45 + gaps.length), sub: 'awaiting an answer', icon: 'triangle-warning' },
  ];

  const docChartData = useMemo(
    () =>
      DOC_BARS.map((doc, idx) => ({
        name: doc.name,
        value: doc.count,
        color: idx === 0 ? '#960d32' : idx < 7 ? '#b8224c' : '#d65a79',
      })),
    [],
  );

  const promoteToFaq = (gap: GapItem) => {
    const answerText =
      gap.draftAnswer.trim() || 'Reviewed by support team — check Host Dashboard → Help for step-by-step details.';
    setFaqs((prev) => [
      {
        id: `faq-${Date.now()}`,
        question: gap.question,
        answer: answerText,
        active: true,
      },
      ...prev,
    ]);
    setGaps((prev) => prev.filter((g) => g.id !== gap.id));
    showToast('Promoted question to instant FAQ');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white flex items-center gap-2 text-balance">
            <FiIcon name="sparkles" size="lg" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Tithi Support</span>
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Review what Tithi couldn&apos;t answer, and turn gaps into instant FAQ answers.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tithi support sections"
          className="inline-flex max-w-full overflow-x-auto bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['Stats', 'Needs Answer', 'FAQs', 'Auto-saved', 'Escalations', 'Hours & holidays'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === t
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'Stats' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((k, idx) => {
              const isGap = k.label === 'Open Gaps';
              const toneOptions = ['blue', 'brand', 'green', 'amber'] as const;
              const curveOptions = ['wave', 'up', 'climb', 'dip'] as const;
              const open = () =>
                openCardDetail({
                  title: k.label,
                  subtitle: 'Tithi Support Bot · 30d Stats',
                  badge: isGap ? 'Needs Review' : 'Summary',
                  badgeTone: isGap ? 'danger' : 'brand',
                  icon: k.icon,
                  metricValue: k.value,
                  metricCaption: k.sub,
                  description: `Live Tithi support automation metric tracking "${k.label}" over the recent 30-day window.`,
                  fields: [
                    { label: 'Current Value', value: k.value, tone: 'mono' },
                    { label: 'Window / Context', value: k.sub, tone: 'default' },
                    { label: 'Active FAQs', value: faqs.filter((f) => f.active).length, tone: 'green' },
                    { label: 'Open Knowledge Gaps', value: 45 + gaps.length, tone: 'danger' },
                  ],
                  bullets: [
                    'Total answers include greetings, FAQs, reused replies, AI answers, and human escalations.',
                    'Adding FAQs helps answer common questions automatically.',
                  ],
                  actionLabel: 'Review Needs Answer',
                  onAction: () => setTab('Needs Answer'),
                });
              return (
                <KpiStatCard
                  key={k.label}
                  label={k.label}
                  value={k.value}
                  icon={k.icon}
                  tone={isGap ? 'danger' : toneOptions[idx % toneOptions.length]}
                  trend={isGap ? 'Review' : '30d'}
                  trendDirection={isGap ? 'down' : 'up'}
                  trendLabel={k.sub}
                  sparkline={isGap ? 'dip' : curveOptions[idx % curveOptions.length]}
                  onClick={open}
                />
              );
            })}
          </div>

          <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
              <FiIcon name="chart-histogram" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>Which .md doc answers the most (last 1000 chat answers)</span>
            </h2>
            <HorizontalBarChart
              data={docChartData}
              series={[{ dataKey: 'value', name: 'Answers', color: '#960d32' }]}
              height={480}
              barSize={14}
              yAxisWidth={210}
              valueFormatter={(v) => `${Number(v).toLocaleString()} answers`}
            />
          </div>
        </div>
      )}

      {tab === 'Needs Answer' && (
        <div className="space-y-3">
          {gaps.length === 0 ? (
            <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-12 text-center text-xs text-[#8c716d]">
              All open gaps have been promoted to instant FAQs.
            </div>
          ) : (
            gaps.map((g) => (
              <div
                key={g.id}
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#2b0a14] dark:text-white">{g.question}</div>
                    <div className="font-mono text-[11px] text-[#8c716d] dark:text-[#b39a96] mt-0.5 tabular-nums">
                      Asked {g.askedCount} times · last {g.lastAsked}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={g.draftAnswer}
                    onChange={(e) =>
                      setGaps((prev) =>
                        prev.map((x) => (x.id === g.id ? { ...x, draftAnswer: e.target.value } : x))
                      )
                    }
                    placeholder="Write instant FAQ answer..."
                    className="flex-1 h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => promoteToFaq(g)}
                    className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold shrink-0"
                  >
                    Promote to FAQ
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'FAQs' && (
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-bold text-[#2b0a14] dark:text-white">{faq.question}</div>
                <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0]">{faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFaqs((prev) =>
                    prev.map((f) => (f.id === faq.id ? { ...f, active: !f.active } : f))
                  );
                  showToast('FAQ state updated');
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                  faq.active
                    ? 'bg-[#e3f4ea] text-[#17603c] dark:bg-[#173624] dark:text-[#86efac]'
                    : 'bg-[#f5ecea] text-[#6b524f] dark:bg-[#3a121f] dark:text-[#d9c4c0]'
                }`}
              >
                {faq.active ? 'Live FAQ' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      )}

      {(tab === 'Auto-saved' || tab === 'Escalations' || tab === 'Hours & holidays') && (
        <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              {tab}
            </h2>
            {tab === 'Hours & holidays' ? (
              <button
                type="button"
                onClick={() => {
                  setSupportHoursActive((v) => !v);
                  showToast('Updated live handoff hours');
                }}
                className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
              >
                {supportHoursActive ? 'Pause Live Handoff' : 'Enable Live Handoff'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => showToast(`Synced ${tab} rules`)}
                className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
              >
                Sync Tithi Knowledge
              </button>
            )}
          </div>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0]">
            {tab === 'Auto-saved' && '0 auto-promoted answers awaiting human approval.'}
            {tab === 'Escalations' && '2 active SLA-breached escalations linked to Support Inbox.'}
            {tab === 'Hours & holidays' &&
              (supportHoursActive
                ? 'Live handoff active Mon–Sat, 10:00 AM – 7:00 PM IST.'
                : 'Live handoff paused — outside hours auto-responder active.')}
          </p>
        </div>
      )}
    </div>
  );
}

export function SupportInsightsPage() {
  const { openCardDetail } = useAdmin();
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('90d');

  const kpis = [
    { label: 'Resolved', value: range === '7d' ? '6' : range === '30d' ? '14' : '38', sub: `in the last ${range === '7d' ? '7' : range === '30d' ? '30' : '90'} days`, tone: 'neutral', icon: 'check-circle' },
    { label: 'Product-caused', value: '33%', sub: 'share we could have prevented (product/UX)', tone: 'neutral', icon: 'triangle-warning' },
    { label: 'CSAT', value: '4.67/5', sub: '3 ratings', tone: 'green', icon: 'star' },
    { label: 'Tagged', value: '8%', sub: '3 of 38 given a reason', tone: 'neutral', icon: 'tags' },
    { label: 'Typical first reply', value: '16m', sub: 'Usually within 8h · 2 chats', tone: 'neutral', icon: 'clock' },
    { label: 'Within 2 business hours', value: '50%', sub: '2 threads', tone: 'neutral', icon: 'bolt' },
    { label: 'Waiting now', value: '2', sub: '<1d 0 · 1–3d 0 · >3d 2', tone: 'neutral', icon: 'inbox' },
    { label: 'Reopen rate', value: '0%', sub: '3 resolved', tone: 'neutral', icon: 'refresh' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Support Insights
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Every resolved conversation, tagged — so support becomes product signal.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Insights window"
          className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium"
        >
          {(['7d', '30d', '90d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={range === r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                range === r
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, idx) => {
          const toneOptions = ['blue', 'brand', 'amber', 'neutral'] as const;
          const curveOptions = ['wave', 'up', 'steady', 'climb'] as const;
          const open = () =>
            openCardDetail({
              title: k.label,
              subtitle: `Support Insights · Last ${range}`,
              badge: k.tone === 'green' ? 'Healthy' : 'Metric',
              badgeTone: k.tone === 'green' ? 'green' : 'brand',
              icon: k.icon,
              metricValue: k.value,
              metricCaption: k.sub,
              tone: k.tone === 'green' ? 'green' : 'default',
              description: `Support performance metric "${k.label}" aggregated across resolved and active conversations in the last ${range}.`,
              fields: [
                { label: 'Current Value', value: k.value, tone: k.tone === 'green' ? 'green' : 'mono' },
                { label: 'Window', value: `Last ${range}`, tone: 'default' },
                { label: 'Context', value: k.sub, tone: 'default' },
                { label: 'Source', value: 'Tagged Support Threads', tone: 'mono' },
              ],
              bullets: [
                'Tagging resolved threads improves accuracy for product-caused root analysis.',
                'First reply and 2-hour SLA metrics track business-hours responsiveness.',
              ],
              actionLabel: 'Open Support Inbox',
              actionPath: '/support/inbox',
            });
          return (
            <KpiStatCard
              key={k.label}
              label={k.label}
              value={k.value}
              icon={k.icon}
              tone={k.tone === 'green' ? 'green' : toneOptions[idx % toneOptions.length]}
              trend={k.tone === 'green' ? 'Healthy' : `Last ${range}`}
              trendDirection={k.tone === 'green' ? 'up' : 'neutral'}
              trendLabel={k.sub}
              sparkline={curveOptions[idx % curveOptions.length]}
              onClick={open}
            />
          );
        })}
      </div>

      {/* Support Volume & Resolution Trend */}
      <AnalyticsExplorerChart
        title="Support Volume & Resolution Trend"
        subtitle="Compare inbound threads, resolved tickets, and product-caused issues by date and time"
        series={SUPPORT_TREND_SERIES}
        defaultActiveKeys={['inbound', 'resolved', 'product_caused']}
        defaultRange="30d"
      />

      {/* Top contact reasons */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3">
        <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
          <FiIcon name="chart-histogram" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
          <span>Top contact reasons</span>
        </h2>
        <HorizontalBarChart
          data={[
            { name: 'How-to / guidance', value: 2, color: '#8c716d' },
            { name: "Couldn't complete a booking", value: 1, color: '#e0506f' },
          ]}
          series={[{ dataKey: 'value', name: 'Threads', color: '#960d32' }]}
          height={128}
          barSize={18}
          yAxisWidth={185}
          tickFormatter={(v) => (Number.isInteger(v) ? String(v) : '')}
          valueFormatter={(v) => `${v} ${Number(v) === 1 ? 'thread' : 'threads'}`}
        />
        <div className="flex items-center gap-4 text-[10px] text-[#8c716d] dark:text-[#b39a96] pt-1">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#e0506f]" /> product/UX-caused
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#8c716d]" /> expected / external
          </span>
        </div>
      </div>

      {/* By area */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-2.5">
        <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">By area</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0]">
            Guidance <strong className="ml-1 font-mono tabular-nums text-[#2b0a14] dark:text-white">2</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#4d3634] dark:text-[#d9c4c0]">
            Booking <strong className="ml-1 font-mono tabular-nums text-[#2b0a14] dark:text-white">1</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

interface AuditRow {
  when: string;
  isoDate: string;
  admin: string;
  role?: string;
  action: string;
  resource: string;
}

const AUDIT_ROWS: AuditRow[] = [
  { when: '18 Dec 2026, 11:08 am', isoDate: '2026-12-18', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
  { when: '18 Dec 2026, 11:08 am', isoDate: '2026-12-18', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 6c4ced29-fbd1-41ac-92f1-575a6a5c8f9f' },
  { when: '17 Dec 2026, 7:42 pm', isoDate: '2026-12-17', admin: '—', action: 'admin.2fa.success', resource: 'admin_user a918bab5-dfc6-4a14-941f-2b44aae117e2' },
  { when: '17 Dec 2026, 6:22 pm', isoDate: '2026-12-17', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 6c4ced29-fbd1-41ac-92f1-575a6a5c8f9f' },
  { when: '17 Dec 2026, 5:06 pm', isoDate: '2026-12-17', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
  { when: '17 Dec 2026, 12:04 pm', isoDate: '2026-12-17', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 6c4ced29-fbd1-41ac-92f1-575a6a5c8f9f' },
  { when: '17 Dec 2026, 8:17 am', isoDate: '2026-12-17', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
  { when: '16 Dec 2026, 7:01 pm', isoDate: '2026-12-16', admin: '—', action: 'admin.2fa.success', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
  { when: '16 Dec 2026, 7:00 pm', isoDate: '2026-12-16', admin: 'sndatarkar@gmail.com', role: 'super', action: 'staff.update', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
  { when: '16 Dec 2026, 6:56 pm', isoDate: '2026-12-16', admin: '—', action: 'admin.2fa.enrolled', resource: 'admin_user 8dc7246f-7187-4bf2-84f2-2aa04c4b32d6a' },
];

export function AuditLogsPage() {
  const { openCardDetail, showToast } = useAdmin();
  const [actionFilter, setActionFilter] = useState('All actions');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AUDIT_ROWS.filter((row) => {
      if (actionFilter !== 'All actions' && row.action !== actionFilter) return false;
      if (fromDate && row.isoDate < fromDate) return false;
      if (toDate && row.isoDate > toDate) return false;
      if (
        q &&
        !row.admin.toLowerCase().includes(q) &&
        !row.action.toLowerCase().includes(q) &&
        !row.resource.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [actionFilter, fromDate, toDate, search]);
  const auditPagination = usePagination(
    visible,
    10,
    `${actionFilter}|${fromDate}|${toDate}|${search}`
  );

  const twoFaCount = AUDIT_ROWS.filter((r) => r.action.startsWith('admin.2fa')).length;
  const staffUpdateCount = AUDIT_ROWS.filter((r) => r.action === 'staff.update').length;
  const todayCount = AUDIT_ROWS.filter((r) => r.isoDate === '2026-12-18').length;

  const inspectRow = (row: AuditRow) => {
    openCardDetail({
      title: row.action,
      subtitle: `Audit Log · ${row.when}`,
      badge: 'Immutable',
      badgeTone: 'neutral',
      icon: 'shield-check',
      description: `Recorded admin action "${row.action}" targeting ${row.resource}.`,
      fields: [
        { label: 'Action', value: row.action, tone: 'brand' },
        { label: 'Actor', value: `${row.admin}${row.role ? ` (${row.role})` : ''}`, tone: 'default' },
        { label: 'Resource Target', value: row.resource, tone: 'mono' },
        { label: 'Timestamp', value: row.when, tone: 'mono' },
        { label: 'ISO Date', value: row.isoDate, tone: 'mono' },
        { label: 'Record type', value: 'Permanent record', tone: 'green' },
      ],
      bullets: [
        'History records are locked and cannot be edited or deleted.',
        'Click Copy resource ID below to reference this target in support or engineering reviews.',
      ],
      actionLabel: 'Copy resource ID',
      onAction: () => {
        navigator.clipboard?.writeText(row.resource).catch(() => {});
        showToast('Copied resource identifier');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
          Audit Logs
        </h1>
        <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
          Permanent history of every team action. 55 records.
        </p>
      </div>

      {/* 4-Card Audit KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiStatCard
          label="Total Records"
          value={55}
          icon="list-check"
          tone="blue"
          trend="Immutable"
          trendDirection="up"
          trendLabel="permanent history log"
          sparkline="climb"
        />
        <KpiStatCard
          label="2FA Events (Page)"
          value={twoFaCount}
          icon="shield-check"
          tone="green"
          trend="Verified"
          trendDirection="up"
          trendLabel="success + enrollments"
          sparkline="steady"
        />
        <KpiStatCard
          label="Staff Updates"
          value={staffUpdateCount}
          icon="users"
          tone="brand"
          trend="Admin ops"
          trendDirection="neutral"
          trendLabel="role & permission writes"
          sparkline="wave"
        />
        <KpiStatCard
          label="Last 24h"
          value={todayCount}
          icon="clock"
          tone="amber"
          trend="Active"
          trendDirection="up"
          trendLabel="verified operator logins"
          sparkline="up"
        />
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
            Search actor or resource
          </label>
          <div className="relative">
            <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email, action, or admin_user ID..."
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
            Action
          </label>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          >
            <option>All actions</option>
            <option>admin.2fa.success</option>
            <option>staff.update</option>
            <option>admin.2fa.enrolled</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
            From
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono text-[#2b0a14] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#6b524f] dark:text-[#b39a96] mb-1">
            To
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-mono text-[#2b0a14] dark:text-white"
          />
        </div>

        {(fromDate || toDate || actionFilter !== 'All actions' || search) && (
          <button
            type="button"
            onClick={() => {
              setFromDate('');
              setToDate('');
              setActionFilter('All actions');
              setSearch('');
            }}
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0]"
          >
            Clear
          </button>
        )}
      </div>

      {/* Audit Records Container */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
        {/* Mobile Audit Cards (< md) */}
        <div className="md:hidden divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {visible.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8c716d] dark:text-[#b39a96]">
              No audit events match your filters.
            </div>
          ) : (
            auditPagination.pageItems.map((row, idx) => (
              <div
                key={idx}
                onClick={() => inspectRow(row)}
                className="p-4 space-y-1.5 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] font-mono text-[11px] font-semibold">
                    {row.action}
                  </span>
                  <span className="font-mono text-[10px] text-[#8c716d] dark:text-[#b39a96] tabular-nums">
                    {row.when}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#2b0a14] dark:text-white">
                  Admin: {row.admin} {row.role ? `(${row.role})` : ''}
                </div>
                <div className="font-mono text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate">
                  {row.resource}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Audit Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <th className="py-2.5 px-5">When</th>
                <th className="py-2.5 px-4">Admin</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-5">Resource</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[#8c716d] dark:text-[#b39a96]">
                    No audit events match your filters.
                  </td>
                </tr>
              ) : (
                auditPagination.pageItems.map((row, idx) => (
                  <tr
                    key={idx}
                    onClick={() => inspectRow(row)}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-5 font-mono text-[#6b524f] dark:text-[#d9c4c0] tabular-nums whitespace-nowrap">
                      {row.when}
                    </td>
                    <td className="py-3 px-4 text-[#2b0a14] dark:text-white">
                      <div>{row.admin}</div>
                      {row.role && (
                        <div className="text-[10px] text-[#8c716d] dark:text-[#b39a96]">{row.role}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] font-mono text-[11px] font-semibold">
                        {row.action}
                      </span>
                    </td>
                    <td className="py-3 px-5 font-mono text-[11px] text-[#6b524f] dark:text-[#d9c4c0]">
                      {row.resource}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={auditPagination.page}
          pageSize={auditPagination.pageSize}
          totalItems={auditPagination.totalItems}
          totalPages={auditPagination.totalPages}
          onPageChange={auditPagination.setPage}
          onPageSizeChange={auditPagination.setPageSize}
          itemLabel="logs"
        />
      </div>
    </div>
  );
}
