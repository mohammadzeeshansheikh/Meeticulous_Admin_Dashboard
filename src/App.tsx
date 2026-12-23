import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from './context/AdminContext';
import { AdminLayout } from './components/layout/AdminLayout';
import { DashboardOverview } from './pages/DashboardOverview';
import { RevenuePage } from './pages/RevenuePage';
import { HostsPage } from './pages/HostsPage';
import { BookingsPage } from './pages/BookingsPage';
import { PendingActionsPage } from './pages/PendingActionsPage';
import { HostActivationPage, MarketingPage } from './pages/InsightsPages';
import {
  OperationsBookingsPage,
  ServiceCategoriesPage,
  ServicesPage,
} from './pages/OperationsPages';
import {
  Guest360Page,
  Host360Page,
  PeopleHostsPage,
  PeopleKycPage,
} from './pages/PeoplePages';
import {
  FinanceDashboardPage,
  JournalPage,
  LedgerPage,
  PayoutsPage,
  SubscriptionPlansPage,
} from './pages/MoneyPages';
import {
  ColdCallingPage,
  SalesDeskPage,
  SalesFollowUpsPage,
  SalesLeadsPage,
  SalesListsPage,
  SalesPipelinePage,
  SalesReportsPage,
} from './pages/SalesPages';
import {
  BadgesPage,
  ColdSequencesPage,
  LifecycleSequencesPage,
  NotificationsSettingsPage,
  TemplatesPage,
} from './pages/MarketingOpsPages';
import {
  AuditLogsPage,
  DisputesPage,
  HostFeedbackPage,
  ReviewsModerationPage,
  SupportInboxPage,
  SupportInsightsPage,
  TithiSupportPage,
} from './pages/SupportSystemPages';
import { SettingsPage } from './pages/SettingsPage';
import { FeatureStatusPage } from './pages/FeatureStatusPage';
import { GuestSearchPage, ProfessionsPage } from './pages/OperationsAdminPages';
import { StaffRolesPage } from './pages/StaffRolesPage';
import { GstPage } from './pages/GstPages';
import { CampaignsPage } from './pages/CampaignsPage';
import { SeoGeoPage } from './pages/SeoGeoPages';
import {
  BlockedIpsPage,
  BlogCommentsPage,
  ReservedSlugsPage,
  TestimonialsPage,
} from './pages/ContentSecurityPages';

export default function App() {
  return (
    <BrowserRouter>
      <AdminProvider>
        <Routes>
          <Route element={<AdminLayout />}>
            {/* Home */}
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/revenue" element={<RevenuePage />} />
            <Route path="/hosts" element={<HostsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/pending-actions" element={<PendingActionsPage />} />
            <Route path="/marketing" element={<MarketingPage />} />
            <Route path="/activation" element={<HostActivationPage />} />
            <Route path="/features" element={<FeatureStatusPage />} />

            {/* Operations */}
            <Route path="/operations/bookings" element={<OperationsBookingsPage />} />
            <Route path="/operations/services" element={<ServicesPage />} />
            <Route path="/operations/categories" element={<ServiceCategoriesPage />} />
            <Route path="/operations/professions" element={<ProfessionsPage />} />
            <Route path="/operations/search" element={<GuestSearchPage section="overview" />} />
            <Route path="/operations/search/queries" element={<GuestSearchPage section="queries" />} />
            <Route path="/operations/search/listings" element={<GuestSearchPage section="listings" />} />
            <Route path="/operations/search/try" element={<GuestSearchPage section="try" />} />
            <Route path="/operations/search/pins" element={<GuestSearchPage section="pins" />} />
            <Route path="/operations/search/hidden" element={<GuestSearchPage section="hidden" />} />

            {/* People */}
            <Route path="/people/hosts/all" element={<PeopleHostsPage mode="all" />} />
            <Route path="/people/hosts/pending" element={<PeopleHostsPage mode="pending" />} />
            <Route path="/people/hosts/active" element={<PeopleHostsPage mode="active" />} />
            <Route path="/people/hosts/suspended" element={<PeopleHostsPage mode="suspended" />} />
            <Route path="/people/kyc/queue" element={<PeopleKycPage mode="queue" />} />
            <Route path="/people/kyc/approved" element={<PeopleKycPage mode="approved" />} />
            <Route path="/people/kyc/rejected" element={<PeopleKycPage mode="rejected" />} />
            <Route path="/people/host-360" element={<Host360Page />} />
            <Route path="/people/guest-360" element={<Guest360Page />} />
            <Route path="/people/staff" element={<StaffRolesPage />} />

            {/* Money */}
            <Route path="/money/finance" element={<FinanceDashboardPage />} />
            <Route path="/money/payouts" element={<PayoutsPage />} />
            <Route path="/money/ledger" element={<LedgerPage />} />
            <Route path="/money/journal" element={<JournalPage />} />
            <Route path="/money/gst" element={<GstPage section="overview" />} />
            <Route path="/money/gst/issues" element={<GstPage section="issues" />} />
            <Route path="/money/gst/settings" element={<GstPage section="settings" />} />
            <Route path="/money/gst/returns" element={<GstPage section="returns" />} />
            <Route path="/money/gst/reconciliation" element={<GstPage section="reconciliation" />} />
            <Route path="/money/gst/itc" element={<GstPage section="itc" />} />
            <Route path="/money/gst/invoices" element={<GstPage section="invoices" />} />
            <Route path="/money/gst/transactions" element={<GstPage section="transactions" />} />
            <Route path="/money/gst/reports" element={<GstPage section="reports" />} />
            <Route path="/money/gst/exports" element={<GstPage section="exports" />} />
            <Route path="/money/plans" element={<SubscriptionPlansPage />} />

            {/* Sales */}
            <Route path="/sales/leads" element={<SalesLeadsPage />} />
            <Route path="/sales/pipeline" element={<SalesPipelinePage />} />
            <Route path="/sales/follow-ups" element={<SalesFollowUpsPage />} />
            <Route path="/sales/desk" element={<SalesDeskPage />} />
            <Route path="/sales/lists" element={<SalesListsPage />} />
            <Route path="/sales/cold-calling" element={<ColdCallingPage section="overview" />} />
            <Route path="/sales/cold-calling/today" element={<ColdCallingPage section="today" />} />
            <Route path="/sales/cold-calling/follow-ups" element={<ColdCallingPage section="follow-ups" />} />
            <Route path="/sales/cold-calling/history" element={<ColdCallingPage section="history" />} />
            <Route path="/sales/cold-calling/lists" element={<ColdCallingPage section="lists" />} />
            <Route path="/sales/cold-calling/reports" element={<ColdCallingPage section="reports" />} />
            <Route path="/sales/reports" element={<SalesReportsPage />} />

            {/* Marketing */}
            <Route path="/marketing/campaigns" element={<CampaignsPage />} />
            <Route path="/marketing/cold-sequences" element={<ColdSequencesPage />} />
            <Route path="/marketing/lifecycle-sequences" element={<LifecycleSequencesPage />} />
            <Route path="/marketing/templates" element={<TemplatesPage />} />
            <Route path="/marketing/notifications" element={<NotificationsSettingsPage />} />
            <Route path="/marketing/badges" element={<BadgesPage />} />

            {/* SEO & GEO */}
            <Route path="/seo" element={<SeoGeoPage section="dashboard" />} />
            <Route path="/seo/services" element={<SeoGeoPage section="services" />} />
            <Route path="/seo/profiles" element={<SeoGeoPage section="profiles" />} />
            <Route path="/seo/products" element={<SeoGeoPage section="products" />} />
            <Route path="/seo/courses" element={<SeoGeoPage section="courses" />} />
            <Route path="/seo/memberships" element={<SeoGeoPage section="memberships" />} />
            <Route path="/seo/blogs" element={<SeoGeoPage section="blogs" />} />
            <Route path="/seo/pages" element={<SeoGeoPage section="pages" />} />
            <Route path="/seo/network" element={<SeoGeoPage section="network" />} />
            <Route path="/seo/issues" element={<SeoGeoPage section="issues" />} />
            <Route path="/seo/fixes" element={<SeoGeoPage section="fixes" />} />
            <Route path="/seo/search-console" element={<SeoGeoPage section="search-console" />} />

            {/* Content */}
            <Route path="/content/testimonials" element={<TestimonialsPage />} />
            <Route path="/content/blogs" element={<BlogCommentsPage />} />

            {/* Support */}
            <Route path="/support/inbox" element={<SupportInboxPage />} />
            <Route path="/support/disputes" element={<DisputesPage />} />
            <Route path="/support/reviews" element={<ReviewsModerationPage />} />
            <Route path="/support/feedback" element={<HostFeedbackPage />} />
            <Route path="/support/tithi" element={<TithiSupportPage />} />
            <Route path="/support/insights" element={<SupportInsightsPage />} />

            {/* System */}
            <Route path="/system/settings" element={<SettingsPage />} />
            <Route path="/system/blocked-ips" element={<BlockedIpsPage />} />
            <Route path="/system/reserved" element={<ReservedSlugsPage />} />
            <Route path="/system/audit" element={<AuditLogsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AdminProvider>
    </BrowserRouter>
  );
}
