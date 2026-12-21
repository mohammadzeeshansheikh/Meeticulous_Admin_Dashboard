import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { SlideOverDrawer } from '../common/SlideOverDrawer';
import { CardDetailModal } from '../common/CardDetailModal';
import { CommandPalette } from '../common/CommandPalette';
import { FiIcon } from '../common/FiIcon';
import { PageSkeleton, resolveSkeletonVariant } from '../common/Skeleton';
import { ToastStack } from '../common/ToastStack';
import { useAdmin } from '../../context/AdminContext';

interface IrisState {
  pathname: string;
  key: number;
  x: number;
  y: number;
  r: number;
  active: boolean;
}

export function AdminLayout() {
  const { sidebarCollapsed, settings, toasts } = useAdmin();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const lastPointerRef = useRef<{ x: number; y: number; ts: number } | null>(null);
  const prevPathRef = useRef(location.pathname);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [loadingPath, setLoadingPath] = useState<string | null>(location.pathname);
  const [iris, setIris] = useState<IrisState>({
    pathname: location.pathname,
    key: 0,
    x: 0,
    y: 0,
    r: 1400,
    active: false,
  });

  useEffect(() => {
    const initialPath = location.pathname;
    const timer = window.setTimeout(() => {
      setLoadingPath((prev) => (prev === initialPath ? null : prev));
    }, 420);
    return () => window.clearTimeout(timer);
    // Only run for the initial page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      lastPointerRef.current = { x: e.clientX, y: e.clientY, ts: Date.now() };
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useLayoutEffect(() => {
    if (prevPathRef.current === location.pathname) {
      return;
    }
    prevPathRef.current = location.pathname;

    const mainEl = mainRef.current;
    const rect = mainEl?.getBoundingClientRect();
    const width = rect?.width || window.innerWidth;
    const visibleHeight = Math.max(window.innerHeight - 60, 480);
    const height = Math.max(rect?.height || visibleHeight, visibleHeight);
    const pointer = lastPointerRef.current;
    const hasFreshClick = pointer && Date.now() - pointer.ts < 650;

    let x = width * 0.5;
    let y = visibleHeight * 0.36;

    if (hasFreshClick && rect) {
      x = Math.min(Math.max(pointer.x - rect.left, 0), width);
      y = Math.min(Math.max(pointer.y - rect.top, 0), visibleHeight);
    }

    const maxDx = Math.max(x, width - x);
    const maxDy = Math.max(y, height - y);
    const r = Math.ceil(Math.hypot(maxDx, maxDy)) + 48;

    window.scrollTo({ top: 0, behavior: 'auto' });

    const targetPath = location.pathname;
    setLoadingPath(targetPath);

    setIris((prev) => ({
      pathname: targetPath,
      key: prev.key + 1,
      x: Math.round(x),
      y: Math.round(y),
      r,
      active: true,
    }));

    const skeletonTimer = window.setTimeout(() => {
      setLoadingPath((prev) => (prev === targetPath ? null : prev));
    }, 280);

    const irisTimer = window.setTimeout(() => {
      setIris((prev) => (prev.active ? { ...prev, active: false } : prev));
    }, 620);

    return () => {
      window.clearTimeout(skeletonTimer);
      window.clearTimeout(irisTimer);
    };
  }, [location.pathname]);

  const isPageLoading = loadingPath === location.pathname;
  const skeletonVariant = resolveSkeletonVariant(location.pathname);
  const isRevealing = iris.active && iris.pathname === location.pathname;
  const irisStyle = isRevealing
    ? ({
        '--iris-x': `${iris.x}px`,
        '--iris-y': `${iris.y}px`,
        '--iris-r': `${iris.r}px`,
      } as CSSProperties)
    : undefined;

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

          {isRevealing && (
            <div
              key={`iris-ring-${iris.key}`}
              aria-hidden="true"
              style={irisStyle}
              className="absolute inset-0 overflow-hidden pointer-events-none z-10"
            >
              <div className="iris-ring" />
            </div>
          )}

          <div
            key={location.pathname}
            style={irisStyle}
            className={isRevealing ? 'iris-reveal' : ''}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && isRevealing) {
                setIris((prev) => ({ ...prev, active: false }));
              }
            }}
          >
            {isPageLoading ? (
              <PageSkeleton variant={skeletonVariant} />
            ) : (
              <div key={`ready-${location.pathname}`} className="page-motion skeleton-reveal">
                <Outlet />
              </div>
            )}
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
