import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from './FiIcon';
import { useAdmin } from '../../context/AdminContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface CommandItem {
  id: string;
  label: string;
  sublabel?: string;
  hint: string;
  icon: string;
  group: 'Pages & Actions' | 'Hosts' | 'Bookings';
  run: () => void;
}

export function CommandPalette() {
  const {
    cmdOpen,
    setCmdOpen,
    pendingTotal,
    unverifiedHostsCount,
    setDrawer,
    bookings,
    hosts,
    inspectHost,
    inspectBooking,
    darkMode,
    toggleDarkMode,
    exportDashboardCsv,
  } = useAdmin();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useBodyScrollLock(cmdOpen);

  useEffect(() => {
    if (cmdOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [cmdOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const baseCommands: CommandItem[] = [
      {
        id: 'dashboard',
        label: 'Dashboard Overview',
        hint: 'Home',
        icon: 'home',
        group: 'Pages & Actions',
        run: () => navigate('/'),
      },
      {
        id: 'queue',
        label: `Pending Actions (${pendingTotal})`,
        hint: 'Home',
        icon: 'clock',
        group: 'Pages & Actions',
        run: () => navigate('/pending-actions'),
      },
      {
        id: 'rev',
        label: 'Revenue & Earnings Trend',
        hint: 'Home',
        icon: 'chart-line-up',
        group: 'Pages & Actions',
        run: () => navigate('/revenue'),
      },
      {
        id: 'bookings',
        label: `Bookings (${bookings.length})`,
        hint: 'Operations',
        icon: 'calendar',
        group: 'Pages & Actions',
        run: () => navigate('/operations/bookings'),
      },
      {
        id: 'services',
        label: 'Services & Categories',
        hint: 'Operations',
        icon: 'layers',
        group: 'Pages & Actions',
        run: () => navigate('/operations/services'),
      },
      {
        id: 'kyc',
        label: `Hosts & Verification Queue (${unverifiedHostsCount} waiting)`,
        hint: 'People',
        icon: 'shield-check',
        group: 'Pages & Actions',
        run: () => navigate('/people/kyc/queue'),
      },
      {
        id: 'host360',
        label: 'Host & Guest Profiles',
        hint: 'People',
        icon: 'users',
        group: 'Pages & Actions',
        run: () => navigate('/people/host-360'),
      },
      {
        id: 'finance',
        label: 'Finance Overview & Balances',
        hint: 'Money',
        icon: 'indian-rupee-sign',
        group: 'Pages & Actions',
        run: () => navigate('/money/finance'),
      },
      {
        id: 'journal',
        label: 'Transaction History & Ledger',
        hint: 'Money',
        icon: 'book-open-cover',
        group: 'Pages & Actions',
        run: () => navigate('/money/journal'),
      },
      {
        id: 'plans',
        label: 'Subscription Plans',
        hint: 'Money',
        icon: 'credit-card',
        group: 'Pages & Actions',
        run: () => navigate('/money/plans'),
      },
      {
        id: 'leads',
        label: 'Sales Leads, Pipeline & Lists',
        hint: 'Sales',
        icon: 'chart-kanban',
        group: 'Pages & Actions',
        run: () => navigate('/sales/leads'),
      },
      {
        id: 'sequences',
        label: 'Follow-up Flows & Message Templates',
        hint: 'Marketing',
        icon: 'envelope',
        group: 'Pages & Actions',
        run: () => navigate('/marketing/lifecycle-sequences'),
      },
      {
        id: 'notifications',
        label: 'Notification Settings & Badges',
        hint: 'Marketing',
        icon: 'bell',
        group: 'Pages & Actions',
        run: () => navigate('/marketing/notifications'),
      },
      {
        id: 'support',
        label: 'Support Inbox & Reviews',
        hint: 'Support',
        icon: 'inbox',
        group: 'Pages & Actions',
        run: () => navigate('/support/inbox'),
      },
      {
        id: 'settings',
        label: 'General Settings',
        sublabel: 'Platform name, fee & maintenance mode',
        hint: 'System',
        icon: 'settings',
        group: 'Pages & Actions',
        run: () => navigate('/system/settings'),
      },
      {
        id: 'audit',
        label: 'Activity History (Audit Logs)',
        hint: 'System',
        icon: 'document',
        group: 'Pages & Actions',
        run: () => navigate('/system/audit'),
      },
      {
        id: 'add-host',
        label: 'Add a New Host',
        hint: 'Quick Action',
        icon: 'user-add',
        group: 'Pages & Actions',
        run: () => setDrawer({ type: 'add-host' }),
      },
      {
        id: 'export-csv',
        label: 'Download Dashboard CSV',
        hint: 'Quick Action',
        icon: 'download',
        group: 'Pages & Actions',
        run: () => exportDashboardCsv(),
      },
      {
        id: 'theme-toggle',
        label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Quick Action',
        icon: darkMode ? 'sun' : 'moon',
        group: 'Pages & Actions',
        run: () => toggleDarkMode(),
      },
    ];

    const hostItems: CommandItem[] = hosts.map((h) => ({
      id: `host-${h.id}`,
      label: h.name,
      sublabel: `${h.handle} · ${h.email}`,
      hint: h.verified ? 'Verified Host' : 'Needs Review',
      icon: 'user',
      group: 'Hosts',
      run: () => inspectHost(h.id),
    }));

    const bookingItems: CommandItem[] = bookings.slice(0, 20).map((b) => ({
      id: `booking-${b.id}`,
      label: `${b.id} · ${b.title}`,
      sublabel: `${b.host} → ${b.guest}`,
      hint: b.amountLabel,
      icon: 'calendar-check',
      group: 'Bookings',
      run: () => inspectBooking(b.id),
    }));

    return [...baseCommands, ...hostItems, ...bookingItems];
  }, [
    pendingTotal,
    unverifiedHostsCount,
    bookings,
    hosts,
    darkMode,
    navigate,
    setDrawer,
    inspectHost,
    inspectBooking,
    toggleDarkMode,
    exportDashboardCsv,
  ]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) {
      return items.filter((i) => i.group === 'Pages & Actions').slice(0, 12);
    }
    return items
      .filter(
        (c) =>
          c.label.toLowerCase().includes(q) ||
          c.hint.toLowerCase().includes(q) ||
          (c.sublabel && c.sublabel.toLowerCase().includes(q)),
      )
      .slice(0, 18);
  }, [items, q]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!cmdOpen) return null;

  const safeActive = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const runItem = (item: CommandItem) => {
    setCmdOpen(false);
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter' && safeActive >= 0) {
      e.preventDefault();
      runItem(filtered[safeActive]);
    }
  };

  return (
    <div
      className="overlay-backdrop-in fixed inset-0 bg-[#2b0a14]/60 backdrop-blur-[2px] z-50 flex items-start justify-center pt-10 sm:pt-24 px-3 sm:px-4"
      onClick={() => setCmdOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Search"
        className="cmd-palette-in bg-white dark:bg-[#240b13] w-full max-w-xl rounded-2xl shadow-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-[#ebdcd9] dark:border-[#4d202b]">
          <FiIcon name="search" size="sm" className="text-[#8c716d] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, hosts, bookings, or quick actions..."
            className="w-full px-3 py-3.5 text-sm bg-transparent text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none"
          />
          <kbd className="text-[10px] font-mono text-[#8c716d] border border-[#ebdcd9] dark:border-[#4d202b] px-1.5 py-0.5 rounded shrink-0">
            ESC
          </kbd>
        </div>

        <div className="p-1.5 max-h-[60vh] sm:max-h-80 overflow-y-auto overscroll-contain text-xs">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center space-y-1">
              <div className="font-semibold text-[#2b0a14] dark:text-white">
                No matches found
              </div>
              <div className="text-[#8c716d] dark:text-[#b39a96]">
                Try searching for a host name, booking ID, or page like “Settings”.
              </div>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === safeActive;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showGroup = prevGroup !== item.group && q.length > 0;

              return (
                <div key={item.id}>
                  {showGroup && (
                    <div className="px-3 pt-2.5 pb-1 text-[11px] font-medium text-[#8c716d] dark:text-[#b39a96]">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runItem(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]'
                        : 'text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fbf5f3] dark:hover:bg-[#320f1a]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#960d32] text-white'
                            : 'bg-[#fbf5f3] dark:bg-[#1b070d] text-[#960d32] dark:text-[#ff9fb0]'
                        }`}
                      >
                        <FiIcon name={item.icon} size="xs" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium truncate">{item.label}</span>
                        {item.sublabel && (
                          <span className="block text-[11px] text-[#8c716d] dark:text-[#b39a96] truncate">
                            {item.sublabel}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#8c716d] dark:text-[#b39a96] whitespace-nowrap shrink-0 tabular-nums">
                      {item.hint}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#f5ecea] dark:border-[#3a121f] bg-[#fbf5f3]/70 dark:bg-[#1b070d]/70 flex items-center justify-between text-[11px] text-[#8c716d] dark:text-[#b39a96]">
          <span>Use ↑↓ arrows to move · Enter to open</span>
          <span className="hidden sm:inline tabular-nums">{filtered.length} shown</span>
        </div>
      </div>
    </div>
  );
}
