import { FiIcon } from './FiIcon';
import { useAdmin } from '../../context/AdminContext';
import type { ToastVariant } from '../../types/admin';

const VARIANT_META: Record<
  ToastVariant,
  {
    icon: string;
    iconWrap: string;
    bar: string;
    border: string;
  }
> = {
  success: {
    icon: 'check-circle',
    iconWrap: 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]',
    bar: 'bg-[#1f7a4d] dark:bg-[#4ade80]',
    border: 'border-[#b7e4c7] dark:border-[#1f4f33]',
  },
  info: {
    icon: 'info',
    iconWrap: 'bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]',
    bar: 'bg-[#960d32] dark:bg-[#ff9fb0]',
    border: 'border-[#f5c2cd] dark:border-[#5c1a2a]',
  },
  warning: {
    icon: 'triangle-warning',
    iconWrap: 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#92400e] dark:text-[#fcd34d]',
    bar: 'bg-[#d97706] dark:bg-[#fbbf24]',
    border: 'border-[#fde68a] dark:border-[#78350f]',
  },
  error: {
    icon: 'cross-circle',
    iconWrap: 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]',
    bar: 'bg-[#b42318] dark:bg-[#f87171]',
    border: 'border-[#f5c2be] dark:border-[#7a2722]',
  },
};

export function ToastStack() {
  const { toasts, dismissToast, pauseToast, resumeToast } = useAdmin();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[348px] z-50 flex flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const meta = VARIANT_META[toast.variant];
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            onMouseEnter={() => pauseToast(toast.id)}
            onMouseLeave={() => resumeToast(toast.id)}
            className={`toast-card pointer-events-auto relative overflow-hidden rounded-xl bg-white/95 dark:bg-[#240b13]/95 backdrop-blur-md border ${meta.border} shadow-[0_12px_30px_-10px_rgba(43,10,20,0.28)] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.68)] px-3.5 py-3 flex items-center gap-2.5 ${
              toast.leaving ? 'toast-card-out' : 'toast-card-in'
            }`}
          >
            <span
              key={`icon-${toast.id}-${toast.version}`}
              className={`badge-pop w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.iconWrap}`}
            >
              <FiIcon name={meta.icon} size="sm" />
            </span>

            <p className="flex-1 min-w-0 text-xs font-medium leading-snug text-[#2b0a14] dark:text-[#fbf5f3] break-words">
              {toast.message}
            </p>

            {toast.count > 1 && (
              <span
                key={`count-${toast.id}-${toast.count}`}
                className="badge-pop px-1.5 py-0.5 rounded-md bg-[#fbf5f3] dark:bg-[#3a121f] border border-[#ebdcd9] dark:border-[#4d202b] text-[10px] font-mono font-semibold text-[#6b524f] dark:text-[#d9c4c0] tabular-nums shrink-0"
              >
                ×{toast.count}
              </span>
            )}

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="w-6 h-6 rounded-md flex items-center justify-center text-[#8c716d] dark:text-[#b39a96] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] hover:text-[#2b0a14] dark:hover:text-white transition-colors shrink-0"
            >
              <FiIcon name="cross-small" size="sm" />
            </button>

            <span
              key={`bar-${toast.id}-${toast.version}`}
              aria-hidden="true"
              style={{ animationDuration: `${toast.duration}ms` }}
              className={`toast-progress absolute left-0 right-0 bottom-0 h-[2.5px] opacity-80 ${meta.bar}`}
            />
          </div>
        );
      })}
    </div>
  );
}
