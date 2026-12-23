import { useEffect, useRef, useState } from 'react';
import { FiIcon } from './FiIcon';
import { AnimatedNumber } from './AnimatedNumber';
import { getKpiImageForIcon } from '../../assets/kpiImages';

export type KpiTone = 'brand' | 'blue' | 'green' | 'amber' | 'danger' | 'neutral';
export type SparkCurve = 'wave' | 'up' | 'climb' | 'steady' | 'dip' | 'flat';

interface KpiStatCardProps {
  label: string;
  value: string | number;
  icon: string;
  imageSrc?: string;
  tone?: KpiTone;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  subtitle?: string;
  /** Optional custom explanation shown when the card's `i` button is clicked */
  infoText?: string;
  /** Kept optional for caller compatibility; mini graphs are intentionally omitted from KPI blocks */
  sparkline?: SparkCurve;
  badge?: string;
  onClick?: () => void;
  ariaLabel?: string;
  highlight?: boolean;
  className?: string;
  topRight?: React.ReactNode;
  valueClassName?: string;
}

const TONE_STYLES: Record<
  KpiTone,
  {
    iconBg: string;
    iconText: string;
    trendText: string;
  }
> = {
  brand: {
    iconBg: 'bg-[#fdf2f4] dark:bg-[#3d0516]',
    iconText: 'text-[#960d32] dark:text-[#ff9fb0]',
    trendText: 'text-[#960d32] dark:text-[#ff9fb0]',
  },
  blue: {
    iconBg: 'bg-[#eaf2ff] dark:bg-[#162544]',
    iconText: 'text-[#2563eb] dark:text-[#60a5fa]',
    trendText: 'text-[#17603c] dark:text-[#4ade80]',
  },
  green: {
    iconBg: 'bg-[#e3f4ea] dark:bg-[#173624]',
    iconText: 'text-[#17603c] dark:text-[#4ade80]',
    trendText: 'text-[#17603c] dark:text-[#4ade80]',
  },
  amber: {
    iconBg: 'bg-[#fef3c7] dark:bg-[#3f2c0b]',
    iconText: 'text-[#b45309] dark:text-[#fbbf24]',
    trendText: 'text-[#b45309] dark:text-[#fcd34d]',
  },
  danger: {
    iconBg: 'bg-[#fde8e6] dark:bg-[#3f1412]',
    iconText: 'text-[#b42318] dark:text-[#f87171]',
    trendText: 'text-[#b42318] dark:text-[#fca5a5]',
  },
  neutral: {
    iconBg: 'bg-[#f5ecea] dark:bg-[#3a121f]',
    iconText: 'text-[#4d3634] dark:text-[#d9c4c0]',
    trendText: 'text-[#6b524f] dark:text-[#b39a96]',
  },
};

export function KpiStatCard({
  label,
  value,
  icon,
  imageSrc,
  tone = 'blue',
  trend,
  trendDirection = 'up',
  trendLabel,
  subtitle,
  infoText,
  badge,
  onClick,
  ariaLabel,
  highlight = false,
  className = '',
  topRight,
  valueClassName = '',
}: KpiStatCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  const style = TONE_STYLES[tone];
  const resolvedImage = imageSrc ?? getKpiImageForIcon(icon);
  const showImage = Boolean(resolvedImage) && !imgFailed;

  const isClickable = Boolean(onClick);

  const trendArrow =
    trendDirection === 'up' ? '↗' : trendDirection === 'down' ? '↘' : '→';

  const trendColorClass =
    trendDirection === 'down'
      ? 'text-[#b42318] dark:text-[#fca5a5]'
      : trendDirection === 'neutral'
      ? 'text-[#6b524f] dark:text-[#b39a96]'
      : 'text-[#17603c] dark:text-[#4ade80]';

  const resolvedInfo =
    infoText ??
    [
      `${label}: currently ${String(value)}.`,
      trend ? `Trend: ${trend}${trendLabel ? ` (${trendLabel.replace(/^·\s*/, '')})` : ''}.` : trendLabel ?? subtitle,
      isClickable ? 'Click the card to open full analytics details.' : null,
    ]
      .filter(Boolean)
      .join(' ');

  useEffect(() => {
    if (!infoOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) {
        setInfoOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInfoOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [infoOpen]);

  return (
    <div
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`stat-card-hover relative overflow-visible rounded-2xl border p-4 sm:p-5 min-h-[126px] sm:min-h-[144px] flex flex-col justify-between text-left ${
        infoOpen ? 'z-30' : 'z-0'
      } ${
        highlight
          ? 'bg-[#fde8e6] dark:bg-[#331012] border-[#eb93a6] dark:border-[#912018]'
          : 'bg-white dark:bg-[#240b13] border-[#ebdcd9] dark:border-[#4d202b]'
      } ${isClickable ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40' : ''} ${className}`}
    >
      {/* Top: Label + Badge / Interactive Info Button */}
      <div className="flex items-start justify-between gap-2 sm:gap-2.5">
        <div className="text-[12.5px] sm:text-[13px] font-medium text-[#6b524f] dark:text-[#b39a96] leading-snug min-w-0 truncate pt-0.5">
          {label}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {badge && !topRight && (
            <span className="px-2 py-0.5 rounded-md bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[10.5px] font-medium text-[#6b524f] dark:text-[#d9c4c0] whitespace-nowrap shrink-0">
              {badge}
            </span>
          )}
          {topRight ? (
            <div>{topRight}</div>
          ) : (
            <div ref={infoRef} className="relative">
              <button
                type="button"
                aria-label={`About ${label}`}
                aria-expanded={infoOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setInfoOpen((prev) => !prev);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                }}
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold transition-colors ${
                  infoOpen
                    ? 'bg-[#960d32] text-white'
                    : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#960d32] dark:text-[#ff9fb0] hover:bg-[#960d32] hover:text-white'
                }`}
              >
                i
              </button>

              {infoOpen && (
                <div
                  role="dialog"
                  aria-label={`${label} details`}
                  onClick={(e) => e.stopPropagation()}
                  className="dropdown-pop-in absolute top-full right-0 mt-2 w-[min(15rem,calc(100vw-2.5rem))] rounded-xl bg-[#2b0a14] dark:bg-[#140409] border border-[#5c162b] text-white p-3 shadow-2xl z-50 text-left"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-[11.5px] font-bold text-white leading-tight">
                      {label}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInfoOpen(false);
                      }}
                      aria-label="Close info"
                      className="text-[#d9c4c0] hover:text-white text-xs leading-none -mt-0.5"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#f0e4e2]">
                    {resolvedInfo}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Middle: Studio Photo Emblem (or Icon) + Metric Value Side-by-Side, Trend Below */}
      <div className="mt-2.5 sm:mt-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {showImage ? (
            <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl overflow-hidden border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] shrink-0 block shadow-2xs">
              <img
                src={resolvedImage}
                alt={`${label} emblem`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            </span>
          ) : (
            <span
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg} ${style.iconText}`}
            >
              <FiIcon name={icon} size="md" />
            </span>
          )}

          <div
            className={`min-w-0 font-display text-2xl sm:text-[30px] font-bold tracking-tight leading-none tabular-nums text-[#2b0a14] dark:text-white ${valueClassName}`}
          >
            <AnimatedNumber value={value} />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-snug">
          {trend && (
            <span className={`font-semibold tabular-nums inline-flex items-center gap-1 ${trendColorClass}`}>
              <span aria-hidden="true">{trendArrow}</span>
              <span>{trend}</span>
            </span>
          )}
          {(trendLabel || subtitle) && (
            <span className="text-[#8c716d] dark:text-[#9c8480] truncate">
              {trendLabel ?? subtitle}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
