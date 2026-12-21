import kpiPlatformRevenue from './images/kpi_platform_revenue_1797755055499.jpg';
import kpiTotalBookings from './images/kpi_total_bookings_1797755055077.jpg';
import kpiActiveHosts from './images/kpi_active_hosts_1797755054573.jpg';
import kpiPendingActions from './images/kpi_pending_actions_1797755055439.jpg';
import kpiCashLiquidity from './images/kpi_cash_liquidity_1797755055533.jpg';

export const KPI_IMAGES = {
  revenue: kpiPlatformRevenue,
  bookings: kpiTotalBookings,
  hosts: kpiActiveHosts,
  pending: kpiPendingActions,
  liquidity: kpiCashLiquidity,
} as const;

export function getKpiImageForIcon(icon?: string): string | undefined {
  if (!icon) return undefined;
  const key = icon.toLowerCase();

  if (
    key === 'indian-rupee-sign' ||
    key === 'usd-circle' ||
    key === 'chart-line-up' ||
    key === 'chart-histogram' ||
    key === 'money' ||
    key === 'badge-percent'
  ) {
    return KPI_IMAGES.revenue;
  }

  if (
    key === 'calendar' ||
    key === 'calendar-check' ||
    key === 'calendar-clock' ||
    key === 'calendar-lines' ||
    key === 'clock-three' ||
    key === 'bookmark'
  ) {
    return KPI_IMAGES.bookings;
  }

  if (
    key === 'users' ||
    key === 'users-alt' ||
    key === 'user' ||
    key === 'user-add' ||
    key === 'user-check' ||
    key === 'following' ||
    key === 'id-badge'
  ) {
    return KPI_IMAGES.hosts;
  }

  if (
    key === 'triangle-warning' ||
    key === 'exclamation' ||
    key === 'clock' ||
    key === 'bell' ||
    key === 'hourglass' ||
    key === 'alarm-clock' ||
    key === 'flag'
  ) {
    return KPI_IMAGES.pending;
  }

  if (
    key === 'wallet' ||
    key === 'coins' ||
    key === 'credit-card' ||
    key === 'bank' ||
    key === 'receipt' ||
    key === 'piggy-bank' ||
    key === 'calculator'
  ) {
    return KPI_IMAGES.liquidity;
  }

  return undefined;
}
