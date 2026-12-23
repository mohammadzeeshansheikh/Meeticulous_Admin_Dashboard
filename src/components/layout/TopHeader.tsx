import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiIcon } from '../common/FiIcon';
import { useAdmin } from '../../context/AdminContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/revenue': 'Revenue',
  '/hosts': 'Hosts',
  '/bookings': 'Bookings',
  '/pending-actions': 'Pending Actions',
  '/marketing': 'Marketing Insights',
  '/activation': 'Host Activation',
  '/features': 'Feature Status',
  '/operations/bookings': 'Operations · Bookings',
  '/operations/services': 'Operations · Services',
  '/operations/categories': 'Operations · Service Categories',
  '/operations/professions': 'Operations · Professions',
  '/operations/search': 'Guest Search · Overview',
  '/operations/search/queries': 'Guest Search · Searches',
  '/operations/search/listings': 'Guest Search · Listings',
  '/operations/search/try': 'Guest Search · Try a Search',
  '/operations/search/pins': 'Guest Search · Pins',
  '/operations/search/hidden': 'Guest Search · Hidden',
  '/people/hosts/all': 'Hosts · All Hosts',
  '/people/hosts/pending': 'Hosts · Pending',
  '/people/hosts/active': 'Hosts · Active',
  '/people/hosts/suspended': 'Hosts · Suspended',
  '/people/kyc/queue': 'KYC · Operations Queue',
  '/people/kyc/approved': 'KYC · Approved',
  '/people/kyc/rejected': 'KYC · Rejected',
  '/people/host-360': 'People · Host Profiles',
  '/people/guest-360': 'People · Guest Profiles',
  '/people/staff': 'People · Staff & Roles',
  '/money/finance': 'Finance Dashboard',
  '/money/payouts': 'Finance · Payouts',
  '/money/ledger': 'Finance · Ledger',
  '/money/journal': 'Finance · Journal',
  '/money/gst': 'GST · Overview',
  '/money/gst/issues': 'GST · Action Center',
  '/money/gst/settings': 'GST · General Settings',
  '/money/gst/returns': 'GST · Returns',
  '/money/gst/reconciliation': 'GST · Reconciliation',
  '/money/gst/itc': 'GST · Input Tax Credit',
  '/money/gst/invoices': 'GST · Invoices',
  '/money/gst/transactions': 'GST · Transactions',
  '/money/gst/reports': 'GST · Reports',
  '/money/gst/exports': 'GST · CA Exports',
  '/money/plans': 'Monetization · Subscription Plans',
  '/sales/leads': 'Sales · Leads',
  '/sales/pipeline': 'Sales · Pipeline',
  '/sales/follow-ups': 'Sales · Follow-ups',
  '/sales/desk': 'Sales · Desk',
  '/sales/lists': 'Sales · Lists',
  '/sales/cold-calling': 'Sales · Cold Calling',
  '/sales/cold-calling/today': "Cold Calling · Today's Calls",
  '/sales/cold-calling/follow-ups': 'Cold Calling · Follow-ups',
  '/sales/cold-calling/history': 'Cold Calling · Call History',
  '/sales/cold-calling/lists': 'Cold Calling · Lists',
  '/sales/cold-calling/reports': 'Cold Calling · Reports',
  '/sales/reports': 'Sales · Reports',
  '/marketing/campaigns': 'Marketing · Campaigns',
  '/marketing/cold-sequences': 'Marketing · Cold Sequences',
  '/marketing/lifecycle-sequences': 'Marketing · Lifecycle Sequences',
  '/marketing/templates': 'Marketing · Message Templates',
  '/marketing/notifications': 'Messaging · Notification Settings',
  '/marketing/badges': 'Messaging · Badges',
  '/seo': 'SEO & GEO · Dashboard',
  '/seo/services': 'SEO & GEO · Services',
  '/seo/profiles': 'SEO & GEO · Profiles',
  '/seo/products': 'SEO & GEO · Products',
  '/seo/courses': 'SEO & GEO · Courses',
  '/seo/memberships': 'SEO & GEO · Memberships',
  '/seo/blogs': 'SEO & GEO · Blog',
  '/seo/pages': 'SEO & GEO · Pages',
  '/seo/network': 'SEO & GEO · Link Network',
  '/seo/issues': 'SEO & GEO · Issues',
  '/seo/fixes': 'SEO & GEO · Fixes',
  '/seo/search-console': 'SEO & GEO · Search Console',
  '/content/testimonials': 'Content · Testimonials',
  '/content/blogs': 'Content · Blog Comments',
  '/support/inbox': 'Support · Inbox',
  '/support/disputes': 'Support · Disputes',
  '/support/reviews': 'Support · Reviews Moderation',
  '/support/feedback': 'Support · Host Feedback',
  '/support/tithi': 'Support · Tithi Support',
  '/support/insights': 'Support · Insights',
  '/system/settings': 'General Settings',
  '/system/blocked-ips': 'Security · Blocked IPs',
  '/system/reserved': 'Security · Reserved Slugs',
  '/system/audit': 'System · Audit Logs',
};

export function TopHeader() {
  const {
    darkMode,
    toggleDarkMode,
    pendingTotal,
    setCmdOpen,
    setDrawer,
    setMobileNavOpen,
    sidebarCollapsed,
    toggleSidebar,
    settings,
    showToast,
  } = useAdmin();

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  useBodyScrollLock(logoutConfirmOpen);
  const quickMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPageTitle = ROUTE_TITLES[location.pathname] ?? 'Dashboard';

  useEffect(() => {
    const brand = settings.platformName?.trim() || 'Meeticulous';
    document.title = `${currentPageTitle} — ${brand}`;
  }, [currentPageTitle, settings.platformName]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(e.target as Node)) {
        setQuickMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuickMenuOpen(false);
        setProfileMenuOpen(false);
        setLogoutConfirmOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="adm-header theme-transition sticky top-0 z-20 h-[60px] flex items-center justify-between gap-3 px-4 md:px-5 flex-shrink-0">
      {/* Left: Mobile & Tablet Trigger + Contextual Breadcrumbs */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="lg:hidden h-9 w-9 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#2a0c15] flex items-center justify-center text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] active:scale-95 transition-all shrink-0"
          aria-label="Open navigation menu"
        >
          <FiIcon name="menu-burger" size="md" />
        </button>

        <button
          type="button"
          onClick={toggleSidebar}
          className="hidden lg:flex h-8 w-8 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#2a0c15] items-center justify-center text-[#4d3634] dark:text-[#ebdcd9] hover:border-[#960d32]/50 hover:text-[#960d32] dark:hover:text-[#ff9fb0] active:scale-95 transition-all shrink-0"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!sidebarCollapsed}
        >
          <span key={sidebarCollapsed ? 'collapsed' : 'expanded'} className="icon-spin-pop">
            <FiIcon name={sidebarCollapsed ? 'angle-double-right' : 'sidebar'} size="sm" />
          </span>
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#6b524f] dark:text-[#d9c4c0] whitespace-nowrap min-w-0">
          <Link
            to="/"
            className="hidden sm:inline hover:text-[#2b0a14] dark:hover:text-white transition-colors font-medium"
          >
            Super Admin
          </Link>
          <span className="hidden sm:inline text-[#d9c4c0] dark:text-[#6b524f]" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-[#2b0a14] dark:text-white truncate">
            {currentPageTitle}
          </span>
        </nav>
      </div>

      {/* Right: Workspace Utility Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Mobile Search Icon Button */}
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="sm:hidden h-8 w-8 rounded-lg flex items-center justify-center text-[#4d3634] dark:text-[#ebdcd9] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors"
          aria-label="Open search"
        >
          <FiIcon name="search" size="md" />
        </button>

        {/* Search (⌘K) */}
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="hidden sm:flex items-center justify-between w-40 lg:w-48 px-3 h-8 rounded-lg bg-[#fbf5f3] dark:bg-[#2a0c15] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#6b524f] dark:text-[#d9c4c0] hover:border-[#960d32]/40 transition-colors whitespace-nowrap"
        >
          <span className="flex items-center gap-1.5">
            <FiIcon name="search" size="xs" className="text-[#8c716d]" />
            <span>Search...</span>
          </span>
          <kbd className="text-[10px] font-mono text-[#8c716d]">⌘K</kbd>
        </button>

        {/* Notification Bell -> Pending Actions */}
        <button
          type="button"
          onClick={() => navigate('/pending-actions')}
          className="relative h-8 w-8 rounded-lg flex items-center justify-center text-[#4d3634] dark:text-[#ebdcd9] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors"
          title={`${pendingTotal} Pending Actions`}
          aria-label={`${pendingTotal} Pending Actions`}
        >
          <FiIcon name="bell" size="md" />
          {pendingTotal > 0 && (
            <span
              key={pendingTotal}
              className="badge-pop absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#b42318] text-white text-[9px] font-mono font-semibold flex items-center justify-center"
            >
              {pendingTotal}
            </span>
          )}
        </button>

        {/* Quick Actions Menu */}
        <div className="relative" ref={quickMenuRef}>
          <button
            type="button"
            onClick={() => {
              setQuickMenuOpen((prev) => !prev);
              setProfileMenuOpen(false);
            }}
            className="h-8 w-8 rounded-lg border border-[#f5c2cd] dark:border-[#5c0820] bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center hover:bg-[#fbe3e8] dark:hover:bg-[#5c0820] active:scale-95 transition-all"
            title="Quick actions"
            aria-label="Quick actions"
            aria-expanded={quickMenuOpen}
          >
            <FiIcon name="bolt" size="md" />
          </button>

          {quickMenuOpen && (
            <div className="dropdown-pop-in absolute right-0 mt-2 w-56 bg-white dark:bg-[#240b13] rounded-xl shadow-lg border border-[#ebdcd9] dark:border-[#4d202b] py-1.5 z-50">
              <div className="px-3.5 py-1.5 text-[11px] font-semibold text-[#8c716d] dark:text-[#b39a96]">
                Quick actions
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawer({ type: 'add-host' });
                  setQuickMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
                  <FiIcon name="plus" size="xs" />
                </span>
                <span>Add Host</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawer({ type: 'send-campaign' });
                  setQuickMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
                  <FiIcon name="paper-plane" size="xs" />
                </span>
                <span>Send Campaign</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/bookings');
                  setQuickMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
                  <FiIcon name="calendar" size="xs" />
                </span>
                <span>View Bookings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/system/settings');
                  setQuickMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
                  <FiIcon name="settings" size="xs" />
                </span>
                <span>General Settings</span>
              </button>
            </div>
          )}
        </div>

        {/* Light / Dark Toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="h-8 w-8 rounded-lg flex items-center justify-center text-[#4d3634] dark:text-[#ebdcd9] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] active:scale-95 transition-all"
          title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle theme"
        >
          <span key={darkMode ? 'dark' : 'light'} className="icon-spin-pop">
            <FiIcon name={darkMode ? 'sun' : 'moon'} size="md" />
          </span>
        </button>

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => {
              setProfileMenuOpen((prev) => !prev);
              setQuickMenuOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            className="flex items-center gap-2 pl-2 border-l border-[#ebdcd9] dark:border-[#4d202b] hover:opacity-85 transition-opacity whitespace-nowrap"
          >
            <span className="w-7 h-7 rounded-full bg-[#960d32] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              Z
            </span>
            <span className="hidden md:block text-left leading-tight">
              <span className="block text-xs font-semibold text-[#2b0a14] dark:text-white">
                Zeeshan Sheikh
              </span>
              <span className="block text-[10.5px] text-[#6b524f] dark:text-[#b39a96]">
                @zeeshansheikh
              </span>
            </span>
            <FiIcon
              name="angle-small-down"
              size="xs"
              className={`text-[#8c716d] hidden md:block transition-transform duration-200 ${
                profileMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileMenuOpen && (
            <div
              role="menu"
              aria-label="Account menu"
              className="dropdown-pop-in absolute right-0 mt-2 w-72 bg-white dark:bg-[#240b13] rounded-xl shadow-lg border border-[#ebdcd9] dark:border-[#4d202b] py-1.5 z-50"
            >
              {/* Signed-in account email */}
              <div className="px-3.5 py-2.5 flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#960d32] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  Z
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white truncate">
                    Zeeshan Sheikh
                  </div>
                  <div
                    title="mohammadzeeshansheikh0@gmail.com"
                    className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate"
                  >
                    mohammadzeeshansheikh0@gmail.com
                  </div>
                </div>
              </div>

              <div className="my-1 border-t border-[#f5ecea] dark:border-[#3a121f]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/system/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="settings" size="xs" />
                </span>
                <span>Settings</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setLogoutConfirmOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#b42318] dark:text-[#fca5a5] hover:bg-[#fde8e6] dark:hover:bg-[#3f1412] transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-md bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5] flex items-center justify-center shrink-0">
                  <FiIcon name="sign-out-alt" size="xs" />
                </span>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2b0a14]/50 backdrop-blur-[2px]"
          onClick={() => setLogoutConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="dropdown-pop-in w-full max-w-sm bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5] flex items-center justify-center shrink-0">
                <FiIcon name="sign-out-alt" size="md" />
              </span>
              <div className="min-w-0">
                <h2
                  id="logout-confirm-title"
                  className="font-display text-base font-bold text-[#2b0a14] dark:text-white"
                >
                  Log out?
                </h2>
                <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-1">
                  You are signed in as{' '}
                  <span className="font-medium text-[#2b0a14] dark:text-white break-all">
                    mohammadzeeshansheikh0@gmail.com
                  </span>
                  . Are you sure you want to log out?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="h-9 px-4 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#1b070d] text-xs font-medium text-[#2b0a14] dark:text-[#fbf5f3] hover:bg-[#fbf5f3] dark:hover:bg-[#3a121f] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  showToast('You have been logged out', 'warning');
                }}
                className="h-9 px-4 rounded-lg bg-[#b42318] hover:bg-[#912018] text-white text-xs font-semibold transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
