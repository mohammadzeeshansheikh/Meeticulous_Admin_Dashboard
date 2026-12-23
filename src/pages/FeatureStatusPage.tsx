import { useMemo, useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { useAdmin } from '../context/AdminContext';
import { FeatureScope, FeatureSwitchItem, INITIAL_FEATURES } from '../data/adminModulesData';

const SCOPES: FeatureScope[] = ['Host', 'Shared', 'Customer'];

export function FeatureStatusPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [features, setFeatures] = useState<FeatureSwitchItem[]>(INITIAL_FEATURES);
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'All' | FeatureScope>('All');
  const [stateFilter, setStateFilter] = useState<'All' | 'ON' | 'OFF'>('All');
  const [addOpen, setAddOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newCategory, setNewCategory] = useState('Operations');
  const [newScope, setNewScope] = useState<FeatureScope>('Shared');
  const [newDesc, setNewDesc] = useState('');

  const enabledCount = useMemo(() => features.filter((f) => f.enabled).length, [features]);
  const disabledCount = features.length - enabledCount;
  const hostCount = useMemo(() => features.filter((f) => f.scope === 'Host').length, [features]);
  const sharedCount = useMemo(() => features.filter((f) => f.scope === 'Shared').length, [features]);
  const customerCount = useMemo(() => features.filter((f) => f.scope === 'Customer').length, [features]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return features.filter((f) => {
      if (scopeFilter !== 'All' && f.scope !== scopeFilter) return false;
      if (stateFilter === 'ON' && !f.enabled) return false;
      if (stateFilter === 'OFF' && f.enabled) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [features, search, scopeFilter, stateFilter]);

  const toggleSwitch = (item: FeatureSwitchItem) => {
    const next = !item.enabled;
    setFeatures((prev) =>
      prev.map((f) => (f.id === item.id ? { ...f, enabled: next } : f))
    );
    showToast(`${item.name} turned ${next ? 'ON' : 'OFF'}.`, next ? 'success' : 'warning');
  };

  const handleAddSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    const cleanKey = newKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    if (!cleanName || !cleanKey) {
      showToast('Enter both a switch name and key.', 'warning');
      return;
    }
    const created: FeatureSwitchItem = {
      id: `f-custom-${Date.now()}`,
      name: cleanName,
      key: cleanKey,
      category: newCategory.trim() || 'Operations',
      scope: newScope,
      description: newDesc.trim() || 'Custom feature flag created from Feature Status.',
      enabled: true,
    };
    setFeatures((prev) => [created, ...prev]);
    setAddOpen(false);
    setNewName('');
    setNewKey('');
    setNewDesc('');
    showToast(`${created.name} added and started ON.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Feature Status
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Turn platform features on or off. New switches always start ON.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs shrink-0"
        >
          <FiIcon name="plus" size="xs" />
          <span>New switch</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Switches"
          value={features.length}
          icon="settings-sliders"
          tone="brand"
          trend={`${hostCount} host`}
          trendDirection="neutral"
          trendLabel={`· ${sharedCount} shared · ${customerCount} customer`}
          infoText="Total runtime feature flags across Host, Shared, and Customer surfaces."
          onClick={() =>
            openCardDetail({
              title: 'Feature Switch Inventory',
              subtitle: 'Breakdown by platform scope',
              icon: 'settings-sliders',
              metricValue: features.length,
              metricCaption: `${enabledCount} active · ${disabledCount} paused`,
              chartData: [
                { name: 'Host', value: hostCount, color: '#960d32' },
                { name: 'Shared', value: sharedCount, color: '#0284c7' },
                { name: 'Customer', value: customerCount, color: '#16a34a' },
              ],
              fields: [
                { label: 'Host Switches', value: hostCount, tone: 'brand' },
                { label: 'Shared Switches', value: sharedCount, tone: 'mono' },
                { label: 'Customer Switches', value: customerCount, tone: 'green' },
                { label: 'Enabled Now', value: enabledCount, tone: 'green' },
                { label: 'Disabled Now', value: disabledCount, tone: 'danger' },
              ],
            })
          }
        />
        <KpiStatCard
          label="Switches ON"
          value={enabledCount}
          icon="shield-check"
          tone="green"
          trend={`${Math.round((enabledCount / Math.max(1, features.length)) * 100)}%`}
          trendDirection="up"
          trendLabel="currently active"
          infoText="Features currently turned ON and live for eligible users."
          onClick={() => setStateFilter((p) => (p === 'ON' ? 'All' : 'ON'))}
        />
        <KpiStatCard
          label="Switches OFF"
          value={disabledCount}
          icon="triangle-warning"
          tone="amber"
          trend="Kill-switch"
          trendDirection="down"
          trendLabel="held or gated"
          infoText="Features currently paused, gated, or awaiting migration rollout."
          onClick={() => setStateFilter((p) => (p === 'OFF' ? 'All' : 'OFF'))}
        />
        <KpiStatCard
          label="Shared Platform"
          value={sharedCount}
          icon="layers"
          tone="blue"
          trend="Core"
          trendDirection="neutral"
          trendLabel="cross-surface flags"
          infoText="Feature switches governing both host and guest surfaces, crons, and Tithi AI."
          onClick={() => setScopeFilter((p) => (p === 'Shared' ? 'All' : 'Shared'))}
        />
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <FiIcon
            name="search"
            size="sm"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8c716d]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search switch name, key, or category…"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg text-[11.5px] font-medium border border-[#ebdcd9]/70 dark:border-[#3d1722]">
            {(['All', 'Host', 'Shared', 'Customer'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScopeFilter(sc)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  scopeFilter === sc
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>

          <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg text-[11.5px] font-medium border border-[#ebdcd9]/70 dark:border-[#3d1722]">
            {(['All', 'ON', 'OFF'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  stateFilter === st
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped Switch Lists */}
      {SCOPES.map((scope) => {
        const items = filtered.filter((f) => f.scope === scope);
        if (items.length === 0) return null;
        return (
          <section key={scope} className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
                {scope}{' '}
                <span className="font-mono text-xs font-medium text-[#8c716d] dark:text-[#b39a96]">
                  ({items.length})
                </span>
              </h2>
              <span className="text-[11px] font-mono text-[#6b524f] dark:text-[#b39a96]">
                {items.filter((i) => i.enabled).length} ON · {items.filter((i) => !i.enabled).length} OFF
              </span>
            </div>

            <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl divide-y divide-[#f0e5e2] dark:divide-[#3a121f] overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <button
                        type="button"
                        onClick={() =>
                          openCardDetail({
                            title: item.name,
                            subtitle: `${item.scope} · ${item.category}`,
                            icon: 'settings-sliders',
                            metricValue: item.enabled ? 'ON' : 'OFF',
                            metricCaption: `Flag key: ${item.key}`,
                            tone: item.enabled ? 'green' : 'danger',
                            description: item.description,
                            fields: [
                              { label: 'Scope', value: item.scope, tone: 'brand' },
                              { label: 'Category', value: item.category },
                              { label: 'Flag Key', value: item.key, tone: 'mono' },
                              { label: 'Status', value: item.enabled ? 'Enabled' : 'Disabled', tone: item.enabled ? 'green' : 'danger' },
                            ],
                          })
                        }
                        className="font-display text-sm font-bold text-[#2b0a14] dark:text-white hover:text-[#960d32] dark:hover:text-[#ff9fb0] text-left transition-colors"
                      >
                        {item.name}
                      </button>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#d9c4c0]">
                        {item.category}
                      </span>
                      <code className="font-mono text-[10.5px] text-[#8c716d] dark:text-[#9c8480] break-all">
                        {item.key}
                      </code>
                    </div>
                    <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={`Toggle ${item.name}`}
                    onClick={() => toggleSwitch(item)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                      item.enabled
                        ? 'bg-[#960d32] border-[#960d32]'
                        : 'bg-[#e6d7d4] dark:bg-[#3a121f] border-[#d6c2be] dark:border-[#5a2635]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
                        item.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl p-10 text-center text-sm text-[#6b524f] dark:text-[#b39a96]">
          No feature switches match your filters.
        </div>
      )}

      {/* New Switch Modal */}
      <FormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddSwitch}
        title="Add Feature Switch"
        subtitle="New switches always start ON."
        submitLabel="Create Switch (ON)"
      >
        <div className="space-y-3.5">
          <div>
            <label className={formLabelClass}>Switch Name</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (!newKey) {
                  setNewKey(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
                }
              }}
              placeholder="e.g. Smart Pricing Assistant"
              className={formInputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={formLabelClass}>Flag Key</label>
              <input
                type="text"
                required
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="smart_pricing"
                className={`${formInputClass} font-mono`}
              />
            </div>
            <div>
              <label className={formLabelClass}>Scope</label>
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as FeatureScope)}
                className={formInputClass}
              >
                {SCOPES.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={formLabelClass}>Category</label>
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Operations"
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>Description</label>
            <textarea
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="What happens when this switch is ON vs OFF?"
              className={formTextareaClass}
            />
          </div>
        </div>
      </FormModal>
    </div>
  );
}
