import { FiIcon } from './FiIcon';

interface DetailsTriggerProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export function DetailsTrigger({
  onClick,
  label = 'Details',
  className = '',
}: DetailsTriggerProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] bg-white/90 dark:bg-[#240b13]/90 text-[10px] font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:border-[#960d32] hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors shrink-0 ${className}`}
      title="View full details"
      aria-label={`View full details`}
    >
      <FiIcon name="info" size="xs" />
      <span>{label}</span>
    </button>
  );
}
