import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FiIcon } from '../common/FiIcon';
import { useAdmin } from '../../context/AdminContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

type MenuGroupId =
  | 'root'
  | 'home'
  | 'operations'
  | 'operations-search'
  | 'people'
  | 'people-hosts'
  | 'people-kyc'
  | 'money'
  | 'money-payments'
  | 'money-gst'
  | 'money-monetization'
  | 'sales'
  | 'sales-cold-calling'
  | 'marketing'
  | 'marketing-campaigns'
  | 'marketing-messaging'
  | 'seo'
  | 'content'
  | 'content-community'
  | 'support'
  | 'system'
  | 'system-security';

function resolveMenuForPath(pathname: string): MenuGroupId {
  if (pathname.startsWith('/operations/search')) return 'operations-search';
  if (pathname.startsWith('/operations')) return 'operations';
  if (pathname.startsWith('/people/hosts')) return 'people-hosts';
  if (pathname.startsWith('/people/kyc')) return 'people-kyc';
  if (pathname.startsWith('/people')) return 'people';
  if (pathname.startsWith('/money/gst')) return 'money-gst';
  if (pathname.startsWith('/money/plans')) return 'money-monetization';
  if (pathname.startsWith('/money')) return 'money-payments';
  if (pathname.startsWith('/sales/cold-calling')) return 'sales-cold-calling';
  if (pathname.startsWith('/sales')) return 'sales';
  if (
    pathname.startsWith('/marketing/campaigns') ||
    pathname.startsWith('/marketing/cold-sequences') ||
    pathname.startsWith('/marketing/lifecycle-sequences') ||
    pathname.startsWith('/marketing/templates')
  ) {
    return 'marketing-campaigns';
  }
  if (
    pathname.startsWith('/marketing/notifications') ||
    pathname.startsWith('/marketing/badges')
  ) {
    return 'marketing-messaging';
  }
  if (pathname.startsWith('/seo')) return 'seo';
  if (pathname.startsWith('/content')) return 'content-community';
  if (pathname.startsWith('/support')) return 'support';
  if (
    pathname.startsWith('/system/audit') ||
    pathname.startsWith('/system/blocked-ips') ||
    pathname.startsWith('/system/reserved')
  ) {
    return 'system-security';
  }
  if (pathname.startsWith('/system')) return 'system';
  return 'home';
}

export function Sidebar() {
  const {
    pendingTotal,
    unverifiedHostsCount,
    bookings,
    setCmdOpen,
    mobileNavOpen,
    setMobileNavOpen,
    sidebarCollapsed,
    toggleSidebar,
    showToast,
    settings,
  } = useAdmin();
  const brandName = settings.platformName?.trim() || 'Meeticulous';
  const [railTooltip, setRailTooltip] = useState<{ label: string; meta?: string; top: number; left: number } | null>(null);

  const showTooltip = (e: React.MouseEvent<HTMLElement>, label: string, meta?: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRailTooltip({ label, meta, top: rect.top + rect.height / 2, left: rect.right + 10 });
  };
  const hideTooltip = () => setRailTooltip(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [menu, setMenu] = useState<MenuGroupId>(() => resolveMenuForPath(location.pathname));

  useBodyScrollLock(mobileNavOpen);

  useEffect(() => {
    setMenu(resolveMenuForPath(location.pathname));
    setRailTooltip(null);
  }, [location.pathname, sidebarCollapsed]);

  const handleNavClick = () => {
    setMobileNavOpen(false);
  };

  interface LinkItem {
    type: 'link';
    to: string;
    label: string;
    icon: string;
    end?: boolean;
    meta?: string;
    metaTone?: 'danger' | 'blush' | 'muted';
  }

  interface SubmenuItem {
    type: 'submenu';
    target: MenuGroupId;
    label: string;
    icon: string;
    meta?: string;
    metaTone?: 'danger' | 'blush' | 'muted';
  }

  type SidebarItem = LinkItem | SubmenuItem;

  const MENU_CONFIG: Record<
    MenuGroupId,
    { title: string; parent: MenuGroupId | null; items: SidebarItem[] }
  > = {
    root: {
      title: 'Meeticulous Admin',
      parent: null,
      items: [
        { type: 'submenu', target: 'home', label: 'Home', icon: 'home' },
        { type: 'submenu', target: 'operations', label: 'Operations', icon: 'briefcase' },
        {
          type: 'submenu',
          target: 'people',
          label: 'People',
          icon: 'users',
          meta: unverifiedHostsCount > 0 ? String(unverifiedHostsCount) : undefined,
          metaTone: 'blush',
        },
        { type: 'submenu', target: 'money', label: 'Money', icon: 'indian-rupee-sign' },
        { type: 'submenu', target: 'sales', label: 'Sales', icon: 'chart-line-up' },
        { type: 'submenu', target: 'marketing', label: 'Marketing', icon: 'envelope', meta: pendingTotal > 0 ? '!' : undefined, metaTone: 'danger' },
        { type: 'submenu', target: 'seo', label: 'SEO & GEO', icon: 'search' },
        { type: 'submenu', target: 'content', label: 'Content', icon: 'pencil' },
        { type: 'submenu', target: 'support', label: 'Support', icon: 'comment' },
        { type: 'submenu', target: 'system', label: 'System', icon: 'settings-sliders' },
      ],
    },
    home: {
      title: 'Home',
      parent: 'root',
      items: [
        { type: 'link', to: '/', label: 'Dashboard', icon: 'apps', end: true },
        { type: 'link', to: '/revenue', label: 'Revenue', icon: 'indian-rupee-sign' },
        {
          type: 'link',
          to: '/hosts',
          label: 'Hosts',
          icon: 'users',
          meta: unverifiedHostsCount > 0 ? `${unverifiedHostsCount} KYC` : undefined,
          metaTone: 'blush',
        },
        {
          type: 'link',
          to: '/bookings',
          label: 'Bookings',
          icon: 'calendar',
          meta: String(bookings.length),
          metaTone: 'muted',
        },
        {
          type: 'link',
          to: '/pending-actions',
          label: 'Pending Actions',
          icon: 'clock',
          meta: String(pendingTotal),
          metaTone: pendingTotal > 0 ? 'danger' : 'muted',
        },
        { type: 'link', to: '/marketing', label: 'Marketing Insights', icon: 'chart-histogram' },
        { type: 'link', to: '/activation', label: 'Host Activation', icon: 'growth-chart-invest' },
        { type: 'link', to: '/features', label: 'Feature Status', icon: 'sparkles' },
      ],
    },
    operations: {
      title: 'Operations',
      parent: 'root',
      items: [
        { type: 'link', to: '/operations/bookings', label: 'Bookings', icon: 'calendar' },
        { type: 'link', to: '/operations/services', label: 'Services', icon: 'layers' },
        { type: 'link', to: '/operations/categories', label: 'Service Categories', icon: 'tags' },
        { type: 'link', to: '/operations/professions', label: 'Professions', icon: 'id-badge' },
        { type: 'submenu', target: 'operations-search', label: 'Guest Search', icon: 'search' },
      ],
    },
    'operations-search': {
      title: 'Guest Search',
      parent: 'operations',
      items: [
        { type: 'link', to: '/operations/search', label: 'Overview', icon: 'apps', end: true },
        { type: 'link', to: '/operations/search/queries', label: 'Searches', icon: 'search' },
        { type: 'link', to: '/operations/search/listings', label: 'Listings', icon: 'layers' },
        { type: 'link', to: '/operations/search/try', label: 'Try a Search', icon: 'sparkles' },
        { type: 'link', to: '/operations/search/pins', label: 'Pins', icon: 'bookmark' },
        { type: 'link', to: '/operations/search/hidden', label: 'Hidden', icon: 'eye-crossed' },
      ],
    },
    people: {
      title: 'People',
      parent: 'root',
      items: [
        {
          type: 'submenu',
          target: 'people-hosts',
          label: 'Hosts',
          icon: 'users',
          meta: unverifiedHostsCount > 0 ? String(unverifiedHostsCount) : undefined,
          metaTone: 'blush',
        },
        { type: 'submenu', target: 'people-kyc', label: 'KYC', icon: 'shield-check' },
        { type: 'link', to: '/people/host-360', label: 'Host Profiles', icon: 'user-check' },
        { type: 'link', to: '/people/guest-360', label: 'Guest Profiles', icon: 'users' },
        { type: 'link', to: '/people/staff', label: 'Staff & Roles', icon: 'shield-check' },
      ],
    },
    'people-hosts': {
      title: 'Hosts',
      parent: 'people',
      items: [
        { type: 'link', to: '/people/hosts/all', label: 'All Hosts', icon: 'users' },
        {
          type: 'link',
          to: '/people/hosts/pending',
          label: 'Pending',
          icon: 'clock',
          meta: String(unverifiedHostsCount),
          metaTone: 'danger',
        },
        { type: 'link', to: '/people/hosts/active', label: 'Active', icon: 'user-check' },
        { type: 'link', to: '/people/hosts/suspended', label: 'Suspended', icon: 'shield-exclamation' },
      ],
    },
    'people-kyc': {
      title: 'KYC',
      parent: 'people',
      items: [
        { type: 'link', to: '/people/kyc/queue', label: 'Queue', icon: 'clock' },
        { type: 'link', to: '/people/kyc/approved', label: 'Approved', icon: 'shield-check' },
        { type: 'link', to: '/people/kyc/rejected', label: 'Rejected', icon: 'shield-exclamation' },
      ],
    },
    money: {
      title: 'Money',
      parent: 'root',
      items: [
        { type: 'submenu', target: 'money-payments', label: 'Payments', icon: 'wallet' },
        { type: 'submenu', target: 'money-gst', label: 'GST', icon: 'receipt' },
        { type: 'submenu', target: 'money-monetization', label: 'Monetization', icon: 'credit-card' },
      ],
    },
    'money-payments': {
      title: 'Payments',
      parent: 'money',
      items: [
        { type: 'link', to: '/money/finance', label: 'Finance Dashboard', icon: 'indian-rupee-sign' },
        { type: 'link', to: '/money/payouts', label: 'Payouts', icon: 'wallet' },
        { type: 'link', to: '/money/ledger', label: 'Ledger', icon: 'book-open-cover' },
        { type: 'link', to: '/money/journal', label: 'Journal', icon: 'document' },
      ],
    },
    'money-gst': {
      title: 'GST',
      parent: 'money',
      items: [
        { type: 'link', to: '/money/gst', label: 'Overview', icon: 'apps', end: true },
        { type: 'link', to: '/money/gst/issues', label: 'Action Center', icon: 'triangle-warning' },
        { type: 'link', to: '/money/gst/settings', label: 'Settings', icon: 'settings' },
        { type: 'link', to: '/money/gst/returns', label: 'Returns', icon: 'calendar' },
        { type: 'link', to: '/money/gst/reconciliation', label: 'Reconciliation', icon: 'check' },
        { type: 'link', to: '/money/gst/itc', label: 'ITC', icon: 'indian-rupee-sign' },
        { type: 'link', to: '/money/gst/invoices', label: 'Invoices', icon: 'receipt' },
        { type: 'link', to: '/money/gst/transactions', label: 'Transactions', icon: 'document' },
        { type: 'link', to: '/money/gst/reports', label: 'Reports', icon: 'chart-histogram' },
        { type: 'link', to: '/money/gst/exports', label: 'CA Exports', icon: 'download' },
      ],
    },
    'money-monetization': {
      title: 'Monetization',
      parent: 'money',
      items: [
        { type: 'link', to: '/money/plans', label: 'Subscription Plans', icon: 'credit-card' },
      ],
    },
    sales: {
      title: 'Sales',
      parent: 'root',
      items: [
        { type: 'link', to: '/sales/leads', label: 'Leads', icon: 'users' },
        { type: 'link', to: '/sales/pipeline', label: 'Pipeline', icon: 'chart-kanban' },
        { type: 'link', to: '/sales/follow-ups', label: 'Follow-ups', icon: 'clock' },
        { type: 'link', to: '/sales/desk', label: 'Desk', icon: 'folder' },
        { type: 'link', to: '/sales/lists', label: 'Lists', icon: 'list-check' },
        { type: 'submenu', target: 'sales-cold-calling', label: 'Cold Calling', icon: 'phone-call' },
        { type: 'link', to: '/sales/reports', label: 'Reports', icon: 'chart-histogram' },
      ],
    },
    'sales-cold-calling': {
      title: 'Cold Calling',
      parent: 'sales',
      items: [
        { type: 'link', to: '/sales/cold-calling', label: 'Overview', icon: 'phone-call', end: true },
        { type: 'link', to: '/sales/cold-calling/today', label: "Today's Calls", icon: 'calendar' },
        { type: 'link', to: '/sales/cold-calling/follow-ups', label: 'Follow-ups', icon: 'clock' },
        { type: 'link', to: '/sales/cold-calling/history', label: 'Call History', icon: 'document' },
        { type: 'link', to: '/sales/cold-calling/lists', label: 'Lists', icon: 'list-check' },
        { type: 'link', to: '/sales/cold-calling/reports', label: 'Reports', icon: 'chart-histogram' },
      ],
    },
    marketing: {
      title: 'Marketing',
      parent: 'root',
      items: [
        { type: 'submenu', target: 'marketing-campaigns', label: 'Campaigns', icon: 'envelope' },
        {
          type: 'submenu',
          target: 'marketing-messaging',
          label: 'Messaging',
          icon: 'paper-plane',
          meta: '14',
          metaTone: 'danger',
        },
      ],
    },
    'marketing-campaigns': {
      title: 'Campaigns',
      parent: 'marketing',
      items: [
        { type: 'link', to: '/marketing/campaigns', label: 'Campaigns', icon: 'paper-plane' },
        { type: 'link', to: '/marketing/cold-sequences', label: 'Cold Sequences', icon: 'envelope' },
        { type: 'link', to: '/marketing/lifecycle-sequences', label: 'Lifecycle Sequences', icon: 'chart-line-up' },
        { type: 'link', to: '/marketing/templates', label: 'Templates', icon: 'document' },
      ],
    },
    'marketing-messaging': {
      title: 'Messaging',
      parent: 'marketing',
      items: [
        {
          type: 'link',
          to: '/marketing/notifications',
          label: 'Notifications',
          icon: 'bell',
          meta: '14',
          metaTone: 'danger',
        },
        { type: 'link', to: '/marketing/badges', label: 'Badges', icon: 'award' },
      ],
    },
    seo: {
      title: 'SEO & GEO',
      parent: 'root',
      items: [
        { type: 'link', to: '/seo', label: 'Dashboard', icon: 'apps', end: true },
        { type: 'link', to: '/seo/services', label: 'Services', icon: 'layers' },
        { type: 'link', to: '/seo/profiles', label: 'Profiles', icon: 'users' },
        { type: 'link', to: '/seo/products', label: 'Products', icon: 'tags' },
        { type: 'link', to: '/seo/courses', label: 'Courses', icon: 'book-open-cover' },
        { type: 'link', to: '/seo/memberships', label: 'Memberships', icon: 'award' },
        { type: 'link', to: '/seo/blogs', label: 'Blog', icon: 'document' },
        { type: 'link', to: '/seo/pages', label: 'Pages', icon: 'folder' },
        { type: 'link', to: '/seo/network', label: 'Link Network', icon: 'chart-line-up' },
        { type: 'link', to: '/seo/issues', label: 'Issues', icon: 'triangle-warning' },
        { type: 'link', to: '/seo/fixes', label: 'Fixes', icon: 'sparkles' },
        { type: 'link', to: '/seo/search-console', label: 'Search Console', icon: 'search' },
      ],
    },
    content: {
      title: 'Content',
      parent: 'root',
      items: [
        { type: 'submenu', target: 'content-community', label: 'Community', icon: 'comment' },
      ],
    },
    'content-community': {
      title: 'Community',
      parent: 'content',
      items: [
        { type: 'link', to: '/content/testimonials', label: 'Testimonials', icon: 'star' },
        { type: 'link', to: '/content/blogs', label: 'Blog Comments', icon: 'comment' },
      ],
    },
    support: {
      title: 'Support',
      parent: 'root',
      items: [
        { type: 'link', to: '/support/inbox', label: 'Inbox', icon: 'inbox' },
        { type: 'link', to: '/support/disputes', label: 'Disputes', icon: 'shield-exclamation' },
        { type: 'link', to: '/support/reviews', label: 'Reviews', icon: 'star' },
        { type: 'link', to: '/support/feedback', label: 'Host Feedback', icon: 'comment' },
        { type: 'link', to: '/support/tithi', label: 'Tithi Support', icon: 'sparkles' },
        { type: 'link', to: '/support/insights', label: 'Insights', icon: 'chart-histogram' },
      ],
    },
    system: {
      title: 'System',
      parent: 'root',
      items: [
        { type: 'link', to: '/system/settings', label: 'General Settings', icon: 'settings' },
        { type: 'submenu', target: 'system-security', label: 'Security', icon: 'shield' },
      ],
    },
    'system-security': {
      title: 'Security',
      parent: 'system',
      items: [
        { type: 'link', to: '/system/blocked-ips', label: 'Blocked IPs', icon: 'ban' },
        { type: 'link', to: '/system/reserved', label: 'Reserved Slugs', icon: 'lock' },
        { type: 'link', to: '/system/audit', label: 'Audit Logs', icon: 'document' },
      ],
    },
  };

  const currentMenu = MENU_CONFIG[menu];

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full bg-[#3d0516] text-[#fbf5f3] select-none border-r border-[#2b0a14]">
      {/* Brand Workspace Header */}
      <div
        className={`flex items-center h-[60px] border-b border-white/10 shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (collapsed) {
              toggleSidebar();
              return;
            }
            navigate('/');
            setMenu('home');
            setMobileNavOpen(false);
          }}
          onMouseEnter={collapsed ? (e) => showTooltip(e, `${brandName} · Expand sidebar`) : undefined}
          onMouseLeave={collapsed ? hideTooltip : undefined}
          aria-label={collapsed ? 'Expand sidebar' : `${brandName} Home`}
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f] rounded-md min-w-0"
        >
          <span className="w-7 h-7 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/assets/aistudio/image_8910eb5c.png"
              alt={brandName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </span>
          {!collapsed && (
            <span className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-display font-bold text-[15px] tracking-tight text-white whitespace-nowrap truncate max-w-[125px]">
                {brandName}
              </span>
              <span className="text-[11px] font-medium text-[#ff9fb0]/85 whitespace-nowrap">
                Admin
              </span>
            </span>
          )}
        </button>

        {!collapsed && (
          <>
            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden lg:flex p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <FiIcon name="angle-double-left" size="sm" />
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10"
              aria-label="Close navigation menu"
            >
              <FiIcon name="cross-small" size="md" />
            </button>
          </>
        )}
      </div>

      {/* ⌘K Command Trigger */}
      <div className={`${collapsed ? 'px-2 pt-3 pb-2 flex justify-center' : 'px-3 pt-3 pb-2'} shrink-0`}>
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            setCmdOpen(true);
          }}
          onMouseEnter={collapsed ? (e) => showTooltip(e, 'Search (⌘K)') : undefined}
          onMouseLeave={collapsed ? hideTooltip : undefined}
          aria-label="Search"
          className={
            collapsed
              ? 'w-10 h-10 flex items-center justify-center rounded-xl bg-black/25 hover:bg-black/35 border border-white/10 text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f]'
              : 'w-full flex items-center justify-between px-3 py-2 rounded-full bg-black/25 hover:bg-black/35 border border-white/10 text-xs text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f]'
          }
        >
          {collapsed ? (
            <FiIcon name="search" size="sm" />
          ) : (
            <>
              <span className="flex items-center gap-2 whitespace-nowrap">
                <FiIcon name="search" size="xs" className="text-white/55" />
                <span>Search...</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white/10 rounded text-white/75">
                ⌘K
              </kbd>
            </>
          )}
        </button>
      </div>

      {/* Drill-down Section Header */}
      {collapsed ? (
        currentMenu.parent ? (
          <div className="px-2 pt-1 pb-1.5 flex justify-center shrink-0">
            <button
              type="button"
              onClick={() => setMenu(currentMenu.parent!)}
              onMouseEnter={(e) => showTooltip(e, `Back from ${currentMenu.title}`)}
              onMouseLeave={hideTooltip}
              aria-label={`Back from ${currentMenu.title}`}
              className="w-10 h-9 flex items-center justify-center rounded-xl text-[#ff9fb0] hover:bg-white/[0.08] transition-colors"
            >
              <FiIcon name="angle-small-left" size="md" />
            </button>
          </div>
        ) : (
          <div className="mx-3 my-1 border-t border-white/10 shrink-0" />
        )
      ) : (
        <div className="px-3 pt-2 pb-1 shrink-0">
          {currentMenu.parent ? (
            <button
              type="button"
              onClick={() => setMenu(currentMenu.parent!)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-semibold text-white hover:bg-white/[0.06] transition-colors"
            >
              <FiIcon name="angle-small-left" size="sm" className="text-[#ff9fb0]" />
              <span>{currentMenu.title}</span>
            </button>
          ) : (
            <div className="px-2 py-1.5 text-[11px] font-medium text-white/55">
              {currentMenu.title}
            </div>
          )}
        </div>
      )}

      {/* Primary Navigation */}
      <nav
        className={`sidebar-scroll flex-1 py-1 space-y-1 text-[13px] overflow-y-auto overflow-x-hidden ${
          collapsed ? 'px-2 flex flex-col items-center' : 'px-2.5 space-y-0.5'
        }`}
        aria-label="Primary Admin Navigation"
      >
        {currentMenu.items.map((item) => {
          if (item.type === 'submenu') {
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => setMenu(item.target)}
                onMouseEnter={collapsed ? (e) => showTooltip(e, item.label, item.meta) : undefined}
                onMouseLeave={collapsed ? hideTooltip : undefined}
                aria-label={item.label}
                className={
                  collapsed
                    ? 'relative w-10 h-10 flex items-center justify-center rounded-xl text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f]'
                    : 'w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-white/80 font-medium hover:bg-white/[0.06] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f]'
                }
              >
                {collapsed ? (
                  <>
                    <FiIcon name={item.icon} size="md" className="text-white/80" />
                    {item.meta && (
                      <span
                        className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                          item.metaTone === 'danger' ? 'bg-[#f04438]' : 'bg-[#ff9fb0]'
                        }`}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-2.5 min-w-0">
                      <FiIcon name={item.icon} size="sm" className="text-white/75" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      {item.meta && (
                        <span
                          className={`tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                            item.metaTone === 'danger'
                              ? 'bg-[#b42318] text-white'
                              : 'bg-[#ff9fb0]/20 text-[#ff9fb0]'
                          }`}
                        >
                          {item.meta}
                        </span>
                      )}
                      <FiIcon name="angle-small-right" size="xs" className="text-white/45" />
                    </span>
                  </>
                )}
              </button>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={handleNavClick}
              onMouseEnter={collapsed ? (e) => showTooltip(e, item.label, item.meta) : undefined}
              onMouseLeave={collapsed ? hideTooltip : undefined}
              aria-label={item.label}
              className={({ isActive }) =>
                collapsed
                  ? `relative w-10 h-10 flex items-center justify-center rounded-xl transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f] ${
                      isActive
                        ? 'bg-white/[0.14] text-white'
                        : 'text-white/75 hover:bg-white/[0.07] hover:text-white'
                    }`
                  : `w-full flex items-center justify-between px-3.5 py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0506f] ${
                      isActive
                        ? 'bg-white/[0.09] text-[#d9c4c0] font-semibold'
                        : 'text-white/75 font-medium hover:bg-white/[0.05] hover:text-[#fbf5f3]'
                    }`
              }
            >
              {collapsed ? (
                <>
                  <FiIcon name={item.icon} size="md" />
                  {item.meta && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                        item.metaTone === 'danger' ? 'bg-[#f04438]' : 'bg-[#ff9fb0]'
                      }`}
                    />
                  )}
                </>
              ) : (
                <>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <FiIcon name={item.icon} size="sm" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.meta && (
                    <span
                      className={`tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                        item.metaTone === 'danger'
                          ? 'bg-[#b42318] text-white'
                          : item.metaTone === 'blush'
                          ? 'bg-[#ff9fb0]/20 text-[#ff9fb0]'
                          : 'text-[#ff9fb0]/80'
                      }`}
                    >
                      {item.meta}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div
        className={`border-t border-white/10 space-y-1 text-xs shrink-0 ${
          collapsed ? 'p-2 flex flex-col items-center' : 'p-2.5'
        }`}
      >
        {collapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            onMouseEnter={(e) => showTooltip(e, 'Expand sidebar')}
            onMouseLeave={hideTooltip}
            aria-label="Expand sidebar"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FiIcon name="angle-double-right" size="sm" />
          </button>
        )}

        <button
          type="button"
          onClick={() => showToast('Switched preview to Host Dashboard')}
          onMouseEnter={collapsed ? (e) => showTooltip(e, 'Host Dashboard') : undefined}
          onMouseLeave={collapsed ? hideTooltip : undefined}
          aria-label="Host Dashboard"
          className={
            collapsed
              ? 'w-10 h-10 flex items-center justify-center rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-colors'
              : 'w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-white/80 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap'
          }
        >
          <FiIcon name="arrow-up-right-from-square" size="sm" className="opacity-75" />
          {!collapsed && <span>Host Dashboard</span>}
        </button>

        <button
          type="button"
          onClick={() => showToast('Signed out of Super Admin session')}
          onMouseEnter={collapsed ? (e) => showTooltip(e, 'Sign out') : undefined}
          onMouseLeave={collapsed ? hideTooltip : undefined}
          aria-label="Sign out"
          className={
            collapsed
              ? 'w-10 h-10 flex items-center justify-center rounded-xl text-white/65 hover:bg-white/10 hover:text-white transition-colors'
              : 'w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-white/65 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap'
          }
        >
          <FiIcon name="exit" size="sm" className="opacity-75" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Rail (Toggleable Expanded / Icon-Only) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 z-30 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[271px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Floating Tooltip for Collapsed Icon Rail */}
      {sidebarCollapsed && railTooltip && (
        <div
          key={railTooltip.label}
          style={{ top: railTooltip.top, left: railTooltip.left }}
          className="tooltip-pop-in hidden lg:flex fixed -translate-y-1/2 z-50 pointer-events-none items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#2b0a14] border border-[#e0506f]/40 text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          <span>{railTooltip.label}</span>
          {railTooltip.meta && (
            <span className="px-1.5 py-0.5 rounded bg-[#960d32] text-[#ffe4ea] font-mono text-[10px] font-semibold tabular-nums">
              {railTooltip.meta}
            </span>
          )}
        </div>
      )}

      {/* Mobile & Tablet Slide-Out Sidebar (Always Expanded) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="overlay-backdrop-in fixed inset-0 bg-[#2b0a14]/60 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="sidebar-slide-in relative w-[271px] max-w-[85vw] h-full z-10 shadow-2xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
