import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from './FiIcon';
import { useAdmin } from '../../context/AdminContext';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export function SlideOverDrawer() {
  const {
    drawer,
    closeDrawer,
    bookings,
    hosts,
    settings,
    updateSettings,
    verifyHost,
    verifyAllPendingHosts,
    addHost,
    updateBookingStatus,
    showToast,
  } = useAdmin();

  const navigate = useNavigate();

  // Add Host form state
  const [hostName, setHostName] = useState('');
  const [hostHandle, setHostHandle] = useState('');
  const [hostEmail, setHostEmail] = useState('');
  const [hostPlan, setHostPlan] = useState<'Starter' | 'PRO'>('Starter');

  // Campaign form state
  const [campaignAudience, setCampaignAudience] = useState<'hosts' | 'guests' | 'all'>('all');
  const [campaignChannel, setCampaignChannel] = useState<'email' | 'whatsapp'>('email');
  const [campaignSubject, setCampaignSubject] = useState('New year booking slots are live on Meeticulous');

  // Settings form state
  const [takeRate, setTakeRate] = useState(settings.takeRatePercent);
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);
  const [brandColor, setBrandColor] = useState(settings.brandColor);

  useEffect(() => {
    setTakeRate(settings.takeRatePercent);
    setMaintenanceMode(settings.maintenanceMode);
    setBrandColor(settings.brandColor);
  }, [settings]);

  useBodyScrollLock(drawer.type !== 'closed');

  if (drawer.type === 'closed') return null;

  let title = '';
  let subtitle = '';
  let primaryLabel = 'Done';
  let onPrimary = () => closeDrawer();

  const selectedBooking =
    drawer.type === 'booking'
      ? bookings.find((b) => b.id === drawer.bookingId)
      : undefined;

  const selectedHost =
    drawer.type === 'host' ? hosts.find((h) => h.id === drawer.hostId) : undefined;

  if (drawer.type === 'info') {
    title = drawer.title;
    subtitle = drawer.subtitle;
    primaryLabel = drawer.actionLabel;
    onPrimary = () => {
      if (drawer.onAction) {
        drawer.onAction();
      } else if (drawer.actionPath) {
        navigate(drawer.actionPath);
      } else {
        showToast(`${drawer.actionLabel} executed`);
      }
      closeDrawer();
    };
  } else if (drawer.type === 'hosts') {
    title = drawer.title;
    subtitle = drawer.subtitle;
    primaryLabel = 'Verify All Pending';
    onPrimary = () => {
      verifyAllPendingHosts();
      closeDrawer();
    };
  } else if (drawer.type === 'booking' && selectedBooking) {
    title = selectedBooking.title;
    subtitle = `Booking · ${selectedBooking.date}`;
    primaryLabel =
      selectedBooking.status === 'Pending' ? 'Send Payment Reminder' : 'Close';
    onPrimary = () => {
      if (selectedBooking.status === 'Pending') {
        showToast(`Payment reminder sent to ${selectedBooking.guest}`);
      }
      closeDrawer();
    };
  } else if (drawer.type === 'host' && selectedHost) {
    title = selectedHost.name;
    subtitle = `${selectedHost.handle} · ${selectedHost.plan} Plan`;
    primaryLabel = selectedHost.verified ? 'Open Hosts Directory' : 'Approve KYC';
    onPrimary = () => {
      if (!selectedHost.verified) {
        verifyHost(selectedHost.id);
      } else {
        navigate('/hosts');
      }
      closeDrawer();
    };
  } else if (drawer.type === 'add-host') {
    title = 'Add Host';
    subtitle = 'Invite a new provider to Meeticulous';
    primaryLabel = 'Send Host Invite';
    onPrimary = () => {
      if (!hostName.trim() || !hostHandle.trim()) {
        showToast('Please enter host name and handle', 'error');
        return;
      }
      addHost(
        hostName,
        hostHandle,
        hostPlan,
        hostEmail.trim() || `${hostHandle.replace(/^@/, '')}@example.com`,
      );
      setHostName('');
      setHostHandle('');
      setHostEmail('');
      closeDrawer();
    };
  } else if (drawer.type === 'send-campaign') {
    title = 'Send Campaign';
    subtitle = 'Broadcast to Hosts or Guests';
    primaryLabel = 'Send Broadcast';
    onPrimary = () => {
      showToast(`Queued ${campaignChannel.toUpperCase()} campaign to ${campaignAudience}`);
      closeDrawer();
    };
  } else if (drawer.type === 'settings') {
    title = 'Platform Settings';
    subtitle = 'Fees, Maintenance & Branding';
    primaryLabel = 'Save Settings';
    onPrimary = () => {
      updateSettings({
        ...settings,
        takeRatePercent: takeRate,
        maintenanceMode,
        brandColor,
      });
      closeDrawer();
    };
  }

  const unverifiedHosts = hosts.filter((h) => !h.verified);

  return (
    <>
      <div
        className="overlay-backdrop-in fixed inset-0 bg-[#2b0a14]/55 backdrop-blur-[1px] z-40"
        onClick={closeDrawer}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="drawer-slide-in fixed inset-y-0 right-0 w-full sm:max-w-md bg-white dark:bg-[#240b13] shadow-2xl border-l border-[#ebdcd9] dark:border-[#4d202b] z-50 flex flex-col"
      >
        {/* Drawer Header */}
        <div className="px-4 sm:px-5 py-4 border-b border-[#ebdcd9] dark:border-[#4d202b] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-[#2b0a14] dark:text-white truncate">
              {title}
            </h3>
            <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] truncate">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-[#6b524f] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors shrink-0"
            aria-label="Close drawer"
          >
            <FiIcon name="cross-small" size="md" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto overscroll-contain space-y-3 text-xs">
          {drawer.type === 'info' &&
            drawer.items.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-[#fbf5f3] break-words"
              >
                {item}
              </div>
            ))}

          {drawer.type === 'hosts' && (
            <div className="space-y-2.5">
              {unverifiedHosts.length === 0 ? (
                <div className="p-5 rounded-lg bg-[#e3f4ea] dark:bg-[#173624] border border-[#1f7a4d]/25 text-[#17603c] dark:text-[#a7f3d0] flex items-center gap-2.5">
                  <FiIcon name="check-circle" size="sm" />
                  <span>All 13 hosts have completed KYC verification.</span>
                </div>
              ) : (
                unverifiedHosts.map((host) => (
                  <div
                    key={host.id}
                    className="p-3.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#2b0a14] dark:text-white truncate">
                        {host.name}
                      </div>
                      <div className="text-[11px] text-[#6b524f] dark:text-[#d9c4c0] truncate">
                        {host.handle} · {host.plan} · Unverified
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => verifyHost(host.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white font-medium whitespace-nowrap shrink-0 transition-colors"
                    >
                      Verify
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {drawer.type === 'host' && selectedHost && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] space-y-2.5">
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96] shrink-0">Email</span>
                  <span className="font-medium text-[#2b0a14] dark:text-white text-right break-all">
                    {selectedHost.email}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Plan</span>
                  <span className="font-semibold text-[#2b0a14] dark:text-white">
                    {selectedHost.plan}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Published Services</span>
                  <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    {selectedHost.servicesCount}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Total Bookings</span>
                  <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    {selectedHost.bookingsCount}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Joined</span>
                  <span className="font-mono text-[#2b0a14] dark:text-white tabular-nums">
                    {selectedHost.joinedDate}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">KYC Status</span>
                  <span
                    className={`font-semibold ${
                      selectedHost.verified
                        ? 'text-[#17603c] dark:text-[#86efac]'
                        : 'text-[#960d32] dark:text-[#ff9fb0]'
                    }`}
                  >
                    {selectedHost.verified ? 'Verified' : 'Pending Verification'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {drawer.type === 'booking' && selectedBooking && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Host</span>
                  <span className="font-semibold text-[#2b0a14] dark:text-white">
                    {selectedBooking.host}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Guest</span>
                  <span className="font-semibold text-[#2b0a14] dark:text-white">
                    {selectedBooking.guest}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Amount</span>
                  <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                    {selectedBooking.amountLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Platform Fee ({settings.takeRatePercent}%)</span>
                  <span className="font-mono text-[#2b0a14] dark:text-white tabular-nums">
                    ₹{((selectedBooking.amountNum * settings.takeRatePercent) / 100).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b524f] dark:text-[#b39a96]">Status</span>
                  <span className="font-semibold text-[#2b0a14] dark:text-white">
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0]">
                  Update Booking Status
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Completed', 'Pending', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateBookingStatus(selectedBooking.id, status)}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
                        selectedBooking.status === status
                          ? 'bg-[#960d32] text-white border-[#960d32]'
                          : 'bg-white dark:bg-[#1b070d] text-[#2b0a14] dark:text-[#fbf5f3] border-[#ebdcd9] dark:border-[#4d202b] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {drawer.type === 'add-host' && (
            <div className="space-y-3.5">
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Host Full Name
                </label>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Public Handle
                </label>
                <input
                  type="text"
                  value={hostHandle}
                  onChange={(e) => setHostHandle(e.target.value)}
                  placeholder="e.g. @ananya-deshmukh"
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={hostEmail}
                  onChange={(e) => setHostEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Initial Plan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Starter', 'PRO'] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setHostPlan(plan)}
                      className={`h-9 rounded-lg border font-medium transition-colors ${
                        hostPlan === plan
                          ? 'bg-[#960d32] text-white border-[#960d32]'
                          : 'bg-white dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white'
                      }`}
                    >
                      {plan === 'Starter' ? 'Starter (Free)' : 'PRO (₹1,016.1)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {drawer.type === 'send-campaign' && (
            <div className="space-y-3.5">
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Target Audience
                </label>
                <select
                  value={campaignAudience}
                  onChange={(e) => setCampaignAudience(e.target.value as 'hosts' | 'guests' | 'all')}
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white"
                >
                  <option value="all">All ({hosts.length} Hosts + 10 Guests)</option>
                  <option value="hosts">All {hosts.length} Hosts</option>
                  <option value="guests">10 Registered Guests</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Delivery Channel
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['email', 'whatsapp'] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setCampaignChannel(ch)}
                      className={`h-9 rounded-lg border font-medium uppercase tracking-wide text-[11px] transition-colors ${
                        campaignChannel === ch
                          ? 'bg-[#960d32] text-white border-[#960d32]'
                          : 'bg-white dark:bg-[#1b070d] border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Subject / Message Hook
                </label>
                <textarea
                  rows={3}
                  value={campaignSubject}
                  onChange={(e) => setCampaignSubject(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]"
                />
              </div>
            </div>
          )}

          {drawer.type === 'settings' && (
            <div className="space-y-4">
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Platform Take Rate (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={takeRate}
                  onChange={(e) => setTakeRate(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[#2b0a14] dark:text-white"
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b]">
                <div>
                  <div className="font-semibold text-[#2b0a14] dark:text-white">Maintenance Mode</div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                    Pause public checkout temporarily
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="h-4 w-4 accent-[#960d32]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#2b0a14] dark:text-white mb-1">
                  Primary Brand Hex
                </label>
                <input
                  type="text"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] font-mono text-[#2b0a14] dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] flex justify-end gap-2">
          <button
            type="button"
            onClick={closeDrawer}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#4d3634] dark:text-[#ebdcd9] bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onPrimary}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#960d32] hover:bg-[#7a0a28] transition-colors"
          >
            {primaryLabel}
          </button>
        </div>
      </aside>
    </>
  );
}
