import { useEffect } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { FiIcon } from './FiIcon';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface FormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  title: string;
  subtitle?: string;
  icon?: string;
  submitLabel?: string;
  cancelLabel?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function FormModal({
  open,
  onClose,
  onSubmit,
  title,
  subtitle,
  icon = 'plus',
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  maxWidthClass = 'max-w-lg',
  children,
}: FormModalProps) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="card-detail-backdrop fixed inset-0 bg-[#2b0a14]/55 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <form
        onSubmit={onSubmit}
        className={`card-detail-modal relative z-10 w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl overflow-hidden`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#fdf2f4] dark:bg-[#3d0516] border border-[#f5c2cd] dark:border-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0 mt-0.5">
              <FiIcon name={icon} size="md" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#2b0a14] dark:text-white leading-snug">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#6b524f] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] hover:text-[#2b0a14] dark:hover:text-white transition-colors shrink-0"
            aria-label="Close form"
          >
            <FiIcon name="cross-small" size="md" />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body-stagger flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4 text-xs">
          {children}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] text-xs font-medium text-[#4d3634] dark:text-[#ebdcd9] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <FiIcon name="check" size="xs" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export const formInputClass =
  'w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/50 focus:border-[#960d32] transition-colors';

export const formTextareaClass =
  'w-full p-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/50 focus:border-[#960d32] transition-colors resize-none';

export const formLabelClass =
  'block text-[11px] font-semibold text-[#4d3634] dark:text-[#ebdcd9] mb-1';
