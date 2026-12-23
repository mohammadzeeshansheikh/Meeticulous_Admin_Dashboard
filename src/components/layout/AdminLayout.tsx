import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { SlideOverDrawer } from '../common/SlideOverDrawer';
import { CardDetailModal } from '../common/CardDetailModal';
import { CommandPalette } from '../common/CommandPalette';
import { FiIcon } from '../common/FiIcon';
import { ToastStack } from '../common/ToastStack';
import { useAdmin } from '../../context/AdminContext';

export function AdminLayout() {
  const { sidebarCollapsed, settings, toasts } = useAdmin();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="theme-transition flex min-h-screen bg-[#fbf5f3] dark:bg-[#1b070d] text-[#2b0a14] dark:text-[#fbf5f3] overflow-x-clip">
      <Sidebar />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[271px]'
        }`}
      >
        <TopHeader />

        <main
          ref={mainRef}
          className="relative flex-1 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-[1600px] w-full mx-auto"
        >
          {settings.maintenanceMode && location.pathname !== '/system/settings' && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-[#fef3c7] dark:bg-[#3f2c0b]/85 border border-[#fde68a] dark:border-[#78350f] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400e] dark:text-[#fcd34d]"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <FiIcon name="triangle-warning" size="sm" className="shrink-0" />
                <span>
                  Maintenance Mode is ON — only admins can access {settings.platformName || 'the platform'} right now.
                </span>
              </span>
              <Link
                to="/system/settings"
                className="font-semibold underline underline-offset-2 hover:opacity-80 whitespace-nowrap shrink-0"
              >
                Manage Settings
              </Link>
            </div>
          )}

          <div className="page-motion">
            <Outlet />
          </div>
        </main>
      </div>

      <SlideOverDrawer />
      <CardDetailModal />
      <CommandPalette />

      {/* Back to top button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        title="Back to top"
        className={`fixed bottom-16 sm:bottom-5 h-9 w-9 rounded-full bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-[#960d32] dark:text-[#ff9fb0] shadow-md hover:border-[#960d32] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] flex items-center justify-center transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 ${
          toasts.length > 0 ? 'right-4 sm:right-[380px]' : 'right-4 sm:right-5'
        } ${
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <FiIcon name="angle-small-up" size="md" />
      </button>

      {/* Stacked Toast Notifications */}
      <ToastStack />
    </div>
  );
}
