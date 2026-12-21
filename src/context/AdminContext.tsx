import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_HOSTS,
  INITIAL_QUEUE_GROUPS,
} from '../data/mockData';
import type {
  BookingRecord,
  BookingStatus,
  CardDetailData,
  DateRangeOption,
  DrawerMode,
  HostRecord,
  QueueGroup,
  ToastItem,
  ToastVariant,
} from '../types/admin';

const TOAST_DURATION_MS = 3200;
const TOAST_EXIT_MS = 240;
const MAX_VISIBLE_TOASTS = 4;

function inferToastVariant(msg: string): ToastVariant {
  if (/please enter|enter an |required|invalid|cannot |could not|must be|rejected/i.test(msg)) {
    return 'error';
  }
  if (/maintenance mode|warning|suspended|reset to default|dispute|logged out/i.test(msg)) {
    return 'warning';
  }
  if (
    /theme enabled|sidebar |welcome guide|updated metrics|filtered|moved to page|showing \d+ .* per page|hiding test|including test|excluding internal|including internal|copied|ready|calling |emailing |synced |refreshed |0 open /i.test(
      msg,
    )
  ) {
    return 'info';
  }
  return 'success';
}

interface PlatformSettings {
  platformName: string;
  platformFeeInr: number;
  takeRatePercent: number;
  maintenanceMode: boolean;
  brandColor: string;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: 'Meeticulous',
  platformFeeInr: 10,
  takeRatePercent: 8,
  maintenanceMode: false,
  brandColor: '#960d32',
};

interface AdminContextValue {
  bookings: BookingRecord[];
  hosts: HostRecord[];
  queueGroups: QueueGroup[];
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;
  excludeTest: boolean;
  setExcludeTest: (val: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  showAdminGuide: boolean;
  dismissAdminGuide: () => void;
  drawer: DrawerMode;
  setDrawer: (drawer: DrawerMode) => void;
  closeDrawer: () => void;
  cardDetail: CardDetailData | null;
  openCardDetail: (detail: CardDetailData) => void;
  closeCardDetail: () => void;
  inspectHost: (hostId: string) => void;
  inspectBooking: (bookingId: string) => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  toastMessage: string | null;
  toasts: ToastItem[];
  showToast: (msg: string, variant?: ToastVariant) => void;
  dismissToast: (id: number) => void;
  pauseToast: (id: number) => void;
  resumeToast: (id: number) => void;
  pendingTotal: number;
  unverifiedHostsCount: number;
  settings: PlatformSettings;
  updateSettings: (next: PlatformSettings) => void;
  resolveQueueGroup: (id: QueueGroup['id'], customMsg?: string) => void;
  verifyHost: (hostId: string) => void;
  verifyAllPendingHosts: () => void;
  addHost: (name: string, handle: string, plan: 'Starter' | 'PRO', email: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  exportDashboardCsv: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [hosts, setHosts] = useState<HostRecord[]>(INITIAL_HOSTS);
  const [queueGroups, setQueueGroups] = useState<QueueGroup[]>(INITIAL_QUEUE_GROUPS);

  const [dateRange, setDateRangeState] = useState<DateRangeOption>('launch');
  const [excludeTest, setExcludeTestState] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('meeticulous-admin-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [showAdminGuide, setShowAdminGuide] = useState<boolean>(true);
  const [drawer, setDrawer] = useState<DrawerMode>({ type: 'closed' });
  const [cardDetail, setCardDetail] = useState<CardDetailData | null>(null);
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('meeticulous-admin-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextToastIdRef = useRef(1);
  const toastTimersRef = useRef<
    Map<number, { timer: number | null; remaining: number; startedAt: number; paused: boolean }>
  >(new Map());
  const toastExitTimersRef = useRef<Map<number, number>>(new Map());
  const [settings, setSettings] = useState<PlatformSettings>(() => {
    try {
      const saved = localStorage.getItem('meeticulous-admin-settings');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PlatformSettings>;
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('meeticulous-admin-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const clearToastTimer = useCallback((id: number) => {
    const entry = toastTimersRef.current.get(id);
    if (entry?.timer != null) {
      window.clearTimeout(entry.timer);
    }
    toastTimersRef.current.delete(id);
  }, []);

  const dismissToast = useCallback(
    (id: number) => {
      clearToastTimer(id);
      if (toastExitTimersRef.current.has(id)) return;
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      const exitTimer = window.setTimeout(() => {
        toastExitTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, TOAST_EXIT_MS);
      toastExitTimersRef.current.set(id, exitTimer);
    },
    [clearToastTimer],
  );

  const scheduleToastDismiss = useCallback(
    (id: number, duration: number) => {
      clearToastTimer(id);
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id);
        dismissToast(id);
      }, duration);
      toastTimersRef.current.set(id, {
        timer,
        remaining: duration,
        startedAt: Date.now(),
        paused: false,
      });
    },
    [clearToastTimer, dismissToast],
  );

  const pauseToast = useCallback((id: number) => {
    const entry = toastTimersRef.current.get(id);
    if (!entry || entry.paused) return;
    if (entry.timer != null) {
      window.clearTimeout(entry.timer);
    }
    const elapsed = Date.now() - entry.startedAt;
    entry.remaining = Math.max(400, entry.remaining - elapsed);
    entry.timer = null;
    entry.paused = true;
  }, []);

  const resumeToast = useCallback(
    (id: number) => {
      const entry = toastTimersRef.current.get(id);
      if (!entry || !entry.paused) return;
      scheduleToastDismiss(id, entry.remaining);
    },
    [scheduleToastDismiss],
  );

  const showToast = useCallback(
    (msg: string, variant?: ToastVariant) => {
      const trimmed = msg.trim();
      if (!trimmed) return;
      const resolvedVariant = variant ?? inferToastVariant(trimmed);

      let reusedId: number | null = null;
      const newId = nextToastIdRef.current;

      setToasts((prev) => {
        const existingIdx = prev.findIndex((t) => !t.leaving && t.message === trimmed);
        if (existingIdx !== -1) {
          const existing = prev[existingIdx];
          reusedId = existing.id;
          const updated = [...prev];
          updated[existingIdx] = {
            ...existing,
            variant: resolvedVariant,
            count: existing.count + 1,
            version: existing.version + 1,
          };
          return updated;
        }
        nextToastIdRef.current += 1;
        const item: ToastItem = {
          id: newId,
          message: trimmed,
          variant: resolvedVariant,
          duration: TOAST_DURATION_MS,
          leaving: false,
          count: 1,
          version: 1,
        };
        const nextList = [...prev, item];
        if (nextList.length > MAX_VISIBLE_TOASTS) {
          const overflow = nextList.slice(0, nextList.length - MAX_VISIBLE_TOASTS);
          overflow.forEach((o) => clearToastTimer(o.id));
          return nextList.slice(nextList.length - MAX_VISIBLE_TOASTS);
        }
        return nextList;
      });

      const targetId = reusedId ?? newId;
      scheduleToastDismiss(targetId, TOAST_DURATION_MS);
    },
    [clearToastTimer, scheduleToastDismiss],
  );

  useEffect(() => {
    const timersMap = toastTimersRef.current;
    const exitTimersMap = toastExitTimersRef.current;
    return () => {
      timersMap.forEach((entry) => {
        if (entry.timer != null) window.clearTimeout(entry.timer);
      });
      timersMap.clear();
      exitTimersMap.forEach((timer) => window.clearTimeout(timer));
      exitTimersMap.clear();
    };
  }, []);

  const toastMessage = toasts.length > 0 ? toasts[toasts.length - 1].message : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setDrawer({ type: 'closed' });
        setCardDetail(null);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unverifiedHostsCount = useMemo(
    () => hosts.filter((h) => !h.verified).length,
    [hosts],
  );

  const pendingTotal = useMemo(
    () => queueGroups.reduce((acc, g) => acc + (g.resolved ? 0 : g.count), 0),
    [queueGroups],
  );

  const setDateRange = useCallback(
    (range: DateRangeOption) => {
      setDateRangeState(range);
      const label =
        range === 'launch' ? 'Since 30 Jun 2026' : range === '30d' ? 'Last 30 days' : 'Last 7 days';
      showToast(`Updated metrics for: ${label}`, 'info');
    },
    [showToast],
  );

  const setExcludeTest = useCallback(
    (val: boolean) => {
      setExcludeTestState(val);
      showToast(val ? 'Hiding test bookings' : 'Including test bookings', 'info');
    },
    [showToast],
  );

  const toggleDarkMode = useCallback(() => {
    const next = !darkMode;
    setDarkMode(next);
    showToast(next ? 'Dark theme enabled' : 'Light theme enabled', 'info');
  }, [darkMode, showToast]);

  const toggleSidebar = useCallback(() => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      localStorage.setItem('meeticulous-admin-sidebar-collapsed', String(next));
    } catch {
      // ignore storage errors
    }
    showToast(next ? 'Sidebar collapsed' : 'Sidebar expanded', 'info');
  }, [sidebarCollapsed, showToast]);

  const dismissAdminGuide = useCallback(() => {
    setShowAdminGuide(false);
    showToast('Welcome guide hidden', 'info');
  }, [showToast]);

  const closeDrawer = useCallback(() => {
    setDrawer({ type: 'closed' });
  }, []);

  const openCardDetail = useCallback((detail: CardDetailData) => {
    setCardDetail(detail);
  }, []);

  const closeCardDetail = useCallback(() => {
    setCardDetail(null);
  }, []);

  const resolveQueueGroup = useCallback(
    (id: QueueGroup['id'], customMsg?: string) => {
      setQueueGroups((prev) =>
        prev.map((g) => (g.id === id ? { ...g, resolved: true } : g)),
      );
      if (id === 'kyc') {
        setHosts((prev) => prev.map((h) => ({ ...h, verified: true })));
      }
      const fallback =
        id === 'emails'
          ? 'Retried 22 failed emails'
          : id === 'notifs'
          ? 'Queued 19 notifications'
          : 'Verified pending hosts';
      showToast(customMsg ?? fallback);
    },
    [showToast],
  );

  const verifyHost = useCallback(
    (hostId: string) => {
      const targetHost = hosts.find((h) => h.id === hostId);
      const targetName = targetHost?.name ?? 'Host';
      const nextHosts = hosts.map((h) => (h.id === hostId ? { ...h, verified: true } : h));
      const remainingUnverified = nextHosts.filter((h) => !h.verified).length;
      setHosts(nextHosts);
      setQueueGroups((qPrev) =>
        qPrev.map((g) =>
          g.id === 'kyc'
            ? {
                ...g,
                count: Math.max(0, remainingUnverified),
                resolved: remainingUnverified === 0,
              }
            : g,
        ),
      );
      showToast(`Verified KYC for ${targetName}`);
    },
    [hosts, showToast],
  );

  const verifyAllPendingHosts = useCallback(() => {
    setHosts((prev) => prev.map((h) => ({ ...h, verified: true })));
    setQueueGroups((prev) =>
      prev.map((g) => (g.id === 'kyc' ? { ...g, count: 0, resolved: true } : g)),
    );
    showToast('Verified all pending hosts');
  }, [showToast]);

  const addHost = useCallback(
    (name: string, handle: string, plan: 'Starter' | 'PRO', email: string) => {
      const normalizedHandle = handle.startsWith('@') ? handle : `@${handle}`;
      const newHost: HostRecord = {
        id: `h-${Date.now()}`,
        name: name.trim(),
        handle: normalizedHandle.trim(),
        plan,
        verified: false,
        servicesCount: 0,
        bookingsCount: 0,
        joinedDate: '17 Dec 2026',
        email: email.trim(),
      };
      setHosts((prev) => [newHost, ...prev]);
      setQueueGroups((prev) =>
        prev.map((g) =>
          g.id === 'kyc'
            ? {
                ...g,
                count: g.count + 1,
                resolved: false,
                details: [`${newHost.name} (${newHost.handle}) · Pending verification`, ...g.details],
              }
            : g,
        ),
      );
      showToast(`Invited ${newHost.name} (${newHost.handle})`);
    },
    [showToast],
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      );
      showToast(`Booking status updated to ${status}`);
    },
    [showToast],
  );

  const inspectHost = useCallback(
    (hostId: string) => {
      const host = hosts.find((h) => h.id === hostId);
      if (!host) return;
      setCardDetail({
        title: host.name,
        subtitle: `${host.handle} · ${host.plan} Plan`,
        badge: host.verified ? 'Verified' : 'Pending KYC',
        badgeTone: host.verified ? 'green' : 'danger',
        icon: host.verified ? 'badge-check' : 'user-check',
        metricValue: host.plan,
        metricCaption: `${host.servicesCount} published services · ${host.bookingsCount} total bookings`,
        tone: host.verified ? 'green' : 'brand',
        description: host.verified
          ? `${host.name} is a verified Meeticulous host with payouts and public listings active.`
          : `${host.name} is awaiting KYC verification. Approving enables payouts and live host status.`,
        fields: [
          { label: 'Full Name', value: host.name, tone: 'default' },
          { label: 'Email', value: host.email, tone: 'default' },
          { label: 'Handle', value: host.handle, tone: 'mono' },
          { label: 'Plan Tier', value: host.plan, tone: host.plan === 'PRO' ? 'brand' : 'default' },
          { label: 'Published Services', value: host.servicesCount, tone: 'mono' },
          { label: 'Total Bookings', value: host.bookingsCount, tone: 'mono' },
          { label: 'KYC Status', value: host.verified ? 'Verified' : 'Pending Verification', tone: host.verified ? 'green' : 'danger' },
          { label: 'Joined Date', value: host.joinedDate, tone: 'mono' },
        ],
        bullets: [
          host.verified
            ? 'Identity and bank payout verification are complete.'
            : 'Click Approve KYC below to verify this host and update the KYC queue immediately.',
          `Active handle URL: meeticulous.com/${host.handle.replace(/^@/, '')}`,
        ],
        actionLabel: host.verified ? 'Open Hosts Directory' : 'Approve KYC',
        actionPath: host.verified ? '/hosts' : undefined,
        onAction: host.verified ? undefined : () => verifyHost(host.id),
      });
    },
    [hosts, verifyHost],
  );

  const inspectBooking = useCallback(
    (bookingId: string) => {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) return;

      const buildModal = (currentStatus: BookingStatus): CardDetailData => {
        const fee = (booking.amountNum * settings.takeRatePercent) / 100;
        const net = Math.max(0, booking.amountNum - fee);
        return {
          title: booking.title,
          subtitle: `Booking ${booking.id} · ${booking.date}${booking.isTest ? ' · Test' : ''}`,
          badge: currentStatus,
          badgeTone:
            currentStatus === 'Completed'
              ? 'green'
              : currentStatus === 'Pending'
              ? 'brand'
              : 'danger',
          icon: 'calendar-check',
          metricValue: booking.amountLabel,
          metricCaption: `Gross booking amount · Platform fee (${settings.takeRatePercent}%): ₹${fee.toFixed(2)}`,
          tone:
            currentStatus === 'Completed'
              ? 'green'
              : currentStatus === 'Pending'
              ? 'brand'
              : 'danger',
          description: `${booking.host} hosted "${booking.title}" for ${booking.guest} on ${booking.date}.`,
          fields: [
            { label: 'Booking ID', value: booking.id, tone: 'mono' },
            { label: 'Session Title', value: booking.title, tone: 'default' },
            { label: 'Host', value: booking.host, tone: 'default' },
            { label: 'Guest', value: booking.guest, tone: 'default' },
            { label: 'Booking Date', value: booking.date, tone: 'mono' },
            { label: 'Status', value: currentStatus, tone: currentStatus === 'Completed' ? 'green' : currentStatus === 'Pending' ? 'brand' : 'danger' },
            { label: 'Gross Amount', value: booking.amountLabel, tone: 'mono' },
            { label: `Platform Fee (${settings.takeRatePercent}%)`, value: `₹${fee.toFixed(2)}`, tone: 'brand' },
            { label: 'Net Host Payout', value: `₹${net.toFixed(2)}`, tone: 'green' },
            { label: 'Record Type', value: booking.isTest ? 'Test Booking' : 'Live Booking', tone: 'default' },
            ...(booking.refundedAmount !== undefined
              ? [{ label: 'Refunded Amount', value: `₹${booking.refundedAmount.toFixed(2)}`, tone: 'danger' as const }]
              : []),
          ],
          bullets: [
            currentStatus === 'Pending'
              ? 'Waiting for the guest to finish paying. You can send a friendly reminder below.'
              : `This booking is currently marked as ${currentStatus}.`,
            booking.isTest
              ? 'This is a practice booking and is hidden when "Exclude test" is turned on.'
              : 'This is a real booking included in your reports and earnings.',
          ],
          quickActionsLabel: 'Update Booking Status',
          quickActions: (['Completed', 'Pending', 'Cancelled'] as const).map((nextStatus) => ({
            label: nextStatus,
            active: currentStatus === nextStatus,
            onClick: () => {
              updateBookingStatus(booking.id, nextStatus);
              setCardDetail(buildModal(nextStatus));
            },
          })),
          actionLabel: currentStatus === 'Pending' ? 'Send Payment Reminder' : 'Open Bookings',
          actionPath: currentStatus === 'Pending' ? undefined : '/bookings',
          onAction:
            currentStatus === 'Pending'
              ? () => showToast(`Payment reminder sent to ${booking.guest}`)
              : undefined,
        };
      };

      setCardDetail(buildModal(booking.status));
    },
    [bookings, settings.takeRatePercent, updateBookingStatus, showToast],
  );

  const updateSettings = useCallback(
    (next: PlatformSettings) => {
      const changes: string[] = [];
      if (next.platformName !== settings.platformName) {
        changes.push(`name to "${next.platformName}"`);
      }
      if (next.platformFeeInr !== settings.platformFeeInr) {
        changes.push(`fee to ₹${next.platformFeeInr}`);
      }
      if (next.takeRatePercent !== settings.takeRatePercent) {
        changes.push(`take rate to ${next.takeRatePercent}%`);
      }
      if (next.brandColor !== settings.brandColor) {
        changes.push('brand color');
      }
      const maintenanceChanged = next.maintenanceMode !== settings.maintenanceMode;

      setSettings(next);
      try {
        localStorage.setItem('meeticulous-admin-settings', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }

      if (maintenanceChanged && next.maintenanceMode) {
        showToast('Maintenance Mode turned ON — settings saved', 'warning');
      } else if (maintenanceChanged && !next.maintenanceMode) {
        showToast('Maintenance Mode turned OFF — platform is live', 'success');
      } else if (changes.length > 0) {
        showToast(`Settings saved (${changes.join(', ')})`, 'success');
      } else {
        showToast('Platform settings saved', 'success');
      }
    },
    [settings, showToast],
  );

  const exportDashboardCsv = useCallback(() => {
    const visibleBookings = bookings.filter((b) => (excludeTest ? !b.isTest : true));
    const header = ['Booking ID', 'Session', 'Host', 'Guest', 'Date', 'Amount', 'Status'];
    const rows = visibleBookings.map((b) => [
      b.id,
      `"${b.title.replace(/"/g, '""')}"`,
      `"${b.host}"`,
      `"${b.guest}"`,
      b.date,
      b.amountNum.toString(),
      b.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meeticulous-dashboard-export.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported Dashboard CSV');
  }, [bookings, excludeTest, showToast]);

  const value: AdminContextValue = {
    bookings,
    hosts,
    queueGroups,
    dateRange,
    setDateRange,
    excludeTest,
    setExcludeTest,
    darkMode,
    toggleDarkMode,
    showAdminGuide,
    dismissAdminGuide,
    drawer,
    setDrawer,
    closeDrawer,
    cardDetail,
    openCardDetail,
    closeCardDetail,
    inspectHost,
    inspectBooking,
    cmdOpen,
    setCmdOpen,
    mobileNavOpen,
    setMobileNavOpen,
    sidebarCollapsed,
    toggleSidebar,
    toastMessage,
    toasts,
    showToast,
    dismissToast,
    pauseToast,
    resumeToast,
    pendingTotal,
    unverifiedHostsCount,
    settings,
    updateSettings,
    resolveQueueGroup,
    verifyHost,
    verifyAllPendingHosts,
    addHost,
    updateBookingStatus,
    exportDashboardCsv,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
