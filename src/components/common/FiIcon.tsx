export interface FiIconProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const SIZE_CLASSES: Record<NonNullable<FiIconProps['size']>, string> = {
  xs: 'text-[12px] w-3.5 h-3.5',
  sm: 'text-[14px] w-4 h-4',
  md: 'text-[16px] w-4 h-4',
  lg: 'text-[18px] w-5 h-5',
};

export function FiIcon({ name, size = 'md', className = '', label }: FiIconProps) {
  return (
    <i
      className={`fi fi-rr-${name} inline-flex items-center justify-center leading-none shrink-0 ${SIZE_CLASSES[size]} ${className}`.trim()}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
