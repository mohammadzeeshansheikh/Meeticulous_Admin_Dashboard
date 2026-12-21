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

            {/* Operations */}
            <Route path="/operations/bookings" element={<OperationsBookingsPage />} />
            <Route path="/operations/services" element={<ServicesPage />} />
            <Route path="/operations/categories" element={<ServiceCategoriesPage />} />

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

            {/* Money */}
            <Route path="/money/finance" element={<FinanceDashboardPage />} />
            <Route path="/money/payouts" element={<PayoutsPage />} />
            <Route path="/money/ledger" element={<LedgerPage />} />
            <Route path="/money/journal" element={<JournalPage />} />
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
            <Route path="/marketing/cold-sequences" element={<ColdSequencesPage />} />
            <Route path="/marketing/lifecycle-sequences" element={<LifecycleSequencesPage />} />
            <Route path="/marketing/templates" element={<TemplatesPage />} />
            <Route path="/marketing/notifications" element={<NotificationsSettingsPage />} />
            <Route path="/marketing/badges" element={<BadgesPage />} />

            {/* Support */}
            <Route path="/support/inbox" element={<SupportInboxPage />} />
            <Route path="/support/disputes" element={<DisputesPage />} />
            <Route path="/support/reviews" element={<ReviewsModerationPage />} />
            <Route path="/support/feedback" element={<HostFeedbackPage />} />
            <Route path="/support/tithi" element={<TithiSupportPage />} />
            <Route path="/support/insights" element={<SupportInsightsPage />} />

            {/* System */}
            <Route path="/system/settings" element={<SettingsPage />} />
            <Route path="/system/audit" element={<AuditLogsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AdminProvider>
    </BrowserRouter>
  );
}
