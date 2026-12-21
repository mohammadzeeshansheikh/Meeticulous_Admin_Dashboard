import { useEffect, useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { useAdmin } from '../context/AdminContext';

const GST_RATE = 0.18;

export function SettingsPage() {
  const { settings, updateSettings, darkMode, toggleDarkMode, showToast } = useAdmin();

  const [platformName, setPlatformName] = useState(settings.platformName);
  const [platformFeeInput, setPlatformFeeInput] = useState(String(settings.platformFeeInr));
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);

  useEffect(() => {
    setPlatformName(settings.platformName);
    setPlatformFeeInput(String(settings.platformFeeInr));
    setMaintenanceMode(settings.maintenanceMode);
  }, [settings.platformName, settings.platformFeeInr, settings.maintenanceMode]);

  const parsedFee = Number(platformFeeInput);
  const feeValue = Number.isFinite(parsedFee) && parsedFee >= 0 ? parsedFee : 0;
  const baseFee = feeValue / (1 + GST_RATE);
  const gstAmount = feeValue - baseFee;

  const isDirty =
    platformName.trim() !== settings.platformName ||
    feeValue !== settings.platformFeeInr ||
    maintenanceMode !== settings.maintenanceMode;

  const formatInr = (num: number) =>
    Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = platformName.trim() || 'Meeticulous';
    updateSettings({
      ...settings,
      platformName: cleanedName,
      platformFeeInr: Math.round(feeValue * 100) / 100,
      maintenanceMode,
    });
  };

  const handleResetDefaults = () => {
    setPlatformName('Meeticulous');
    setPlatformFeeInput('10');
    setMaintenanceMode(false);
    showToast('Reset to default values — click Save Settings to apply', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Platform Settings
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6b524f] dark:text-[#d9c4c0] mt-1">
            Global configuration for {settings.platformName || 'Meeticulous'}.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap ${
            maintenanceMode
              ? 'bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#92400e] dark:text-[#fcd34d] border-[#fde68a] dark:border-[#78350f]'
              : 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] border-[#b7e4c7] dark:border-[#1f4f33]'
          }`}
        >
          <FiIcon
            name={maintenanceMode ? 'triangle-warning' : 'check-circle'}
            size="xs"
            className="shrink-0"
          />
          {maintenanceMode ? 'Maintenance Mode' : 'Platform Live'}
        </span>
      </div>

      {/* Main Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden"
        >
          <div className="p-5 sm:p-7 divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {/* Platform Name */}
            <div className="pb-6">
              <label
                htmlFor="platform-name"
                className="block text-sm font-semibold text-[#2b0a14] dark:text-white mb-2"
              >
                Platform Name
              </label>
              <input
                id="platform-name"
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                placeholder="Meeticulous"
                className="w-full h-11 px-3.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-sm text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 focus:border-[#960d32] transition-colors"
              />
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-2">
                This name appears across booking pages, emails, and receipts sent to guests and hosts.
              </p>
            </div>

            {/* Platform Fee */}
            <div className="py-6">
              <label
                htmlFor="platform-fee"
                className="block text-sm font-semibold text-[#2b0a14] dark:text-white mb-2"
              >
                Platform fee (₹, inclusive of GST)
              </label>
              <div className="relative max-w-xs">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#6b524f] dark:text-[#d9c4c0] pointer-events-none">
                  ₹
                </span>
                <input
                  id="platform-fee"
                  type="number"
                  min={0}
                  step="0.01"
                  value={platformFeeInput}
                  onChange={(e) => setPlatformFeeInput(e.target.value)}
                  className="w-full h-11 pl-8 pr-3.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-sm font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 focus:border-[#960d32] transition-colors"
                />
              </div>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-2.5 leading-relaxed">
                The guest pays exactly this on each paid appointment. GST is backed out of it, not added on top ({formatInr(feeValue)} = ₹{baseFee.toFixed(2)} + ₹{gstAmount.toFixed(2)} GST). Products, courses and memberships carry no fee. Default: ₹10. Set 0 for no fee.
              </p>
            </div>

            {/* Maintenance Mode */}
            <div className="py-6 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
                  Maintenance Mode
                </div>
                <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-1">
                  When enabled, only superadmins can access the platform.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={maintenanceMode}
                aria-label="Toggle Maintenance Mode"
                onClick={() => {
                  const next = !maintenanceMode;
                  setMaintenanceMode(next);
                  showToast(
                    next
                      ? 'Maintenance Mode staged ON — click Save Settings to apply'
                      : 'Maintenance Mode staged OFF — click Save Settings to apply',
                    next ? 'warning' : 'info',
                  );
                }}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 ${
                  maintenanceMode
                    ? 'bg-[#960d32]'
                    : 'bg-[#d9c4c0] dark:bg-[#4d202b]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5.5 w-5.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                    maintenanceMode ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {maintenanceMode && (
              <div className="py-4">
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#fef3c7] dark:bg-[#3f2c0b]/70 border border-[#fde68a] dark:border-[#78350f] text-xs text-[#92400e] dark:text-[#fcd34d]">
                  <FiIcon name="triangle-warning" size="sm" className="shrink-0 mt-0.5" />
                  <span>
                    Heads up: Guests and hosts will see a temporary pause message until you turn Maintenance Mode off and save.
                  </span>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="pt-6 space-y-3">
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] active:scale-[0.99] text-white text-sm font-semibold transition-all shadow-xs inline-flex items-center justify-center gap-2"
              >
                <FiIcon name="disk" size="sm" />
                <span>Save Settings</span>
              </button>

              <div className="flex items-center justify-between text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                <span>
                  {isDirty ? 'You have unsaved changes.' : 'All changes are saved.'}
                </span>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="font-medium text-[#960d32] dark:text-[#ff9fb0] hover:underline"
                >
                  Reset to defaults
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Right Summary Column */}
        <div className="lg:col-span-4 space-y-4">
          {/* Live Fee Breakdown Card */}
          <div className="stat-card-hover bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="indian-rupee-sign" size="xs" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                  Fee Breakdown
                </h2>
                <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                  Per paid appointment
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-[#f5ecea] dark:border-[#3a121f]">
                <span className="text-[#6b524f] dark:text-[#d9c4c0]">Guest pays</span>
                <span className="font-mono font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {formatInr(feeValue)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#f5ecea] dark:border-[#3a121f]">
                <span className="text-[#6b524f] dark:text-[#d9c4c0]">Base platform fee</span>
                <span className="font-mono font-semibold text-[#2b0a14] dark:text-white tabular-nums">
                  ₹{baseFee.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#6b524f] dark:text-[#d9c4c0]">GST included (18%)</span>
                <span className="font-mono font-semibold text-[#960d32] dark:text-[#ff9fb0] tabular-nums">
                  ₹{gstAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#8c716d] dark:text-[#b39a96] leading-relaxed">
              {feeValue === 0
                ? 'No platform fee will be charged on paid appointments.'
                : 'Products, courses, and memberships always carry ₹0 fee.'}
            </p>
          </div>

          {/* Appearance Quick Switch Card */}
          <div className="stat-card-hover bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name={darkMode ? 'moon' : 'sun'} size="xs" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                  Appearance
                </div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                  {darkMode ? 'Dark theme active' : 'Light theme active'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]/60 transition-colors shrink-0"
            >
              Switch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
