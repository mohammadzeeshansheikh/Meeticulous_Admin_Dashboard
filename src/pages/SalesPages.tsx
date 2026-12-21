import { useMemo, useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { DetailsTrigger } from '../components/common/DetailsTrigger';
import { useAdmin } from '../context/AdminContext';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { HorizontalBarChart } from '../../components/ui/bar-chart';
import { PaginationBar, usePagination } from '../components/common/PaginationBar';
import { AnalyticsExplorerChart } from '../components/charts/AnalyticsExplorerChart';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const SALES_REPORTS_SERIES = [
  {
    key: 'leads',
    label: 'New Leads',
    color: '#0284c7',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [14, 22, 18, 29, 24, 31, 26],
      '30d': [48, 62, 54, 79, 92, 68, 104, 88],
      '90d': [140, 185, 210, 248, 290, 265, 318, 342],
      mtd: [36, 44, 52, 61, 48, 72, 64],
    },
  },
  {
    key: 'replies',
    label: 'Replies',
    color: '#ea580c',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [3, 5, 4, 8, 6, 9, 7],
      '30d': [9, 14, 11, 18, 22, 16, 26, 21],
      '90d': [28, 36, 44, 52, 64, 58, 72, 81],
      mtd: [7, 10, 12, 15, 11, 19, 16],
    },
  },
  {
    key: 'qualified',
    label: 'Qualified',
    color: '#16a34a',
    unit: 'count' as const,
    aggregateMode: 'sum' as const,
    values: {
      '7d': [1, 2, 1, 3, 2, 3, 2],
      '30d': [2, 4, 3, 5, 7, 4, 8, 6],
      '90d': [8, 11, 13, 16, 19, 18, 22, 26],
      mtd: [2, 3, 3, 4, 3, 5, 4],
    },
  },
];

interface LeadRow {
  id: string;
  name: string;
  contact: string;
  source: string;
  stage: 'New' | 'Qualified' | 'Overdue';
  next: string;
  age: string;
}

const INITIAL_LEADS: LeadRow[] = [
  { id: 'l-1', name: 'Sakshi Milmile', contact: 'unclaimed-188614536', source: 'host_signup', stage: 'New', next: 'Enroll nurture', age: '3d ago' },
  { id: 'l-2', name: 'Shruti Hinge', contact: 'hingeshruti1@gmail.com', source: 'host_signup', stage: 'New', next: '—', age: '3d ago' },
  { id: 'l-3', name: 'Aastha Dadure', contact: 'aasthadadure@gmail.com', source: 'host_signup', stage: 'New', next: '—', age: '3d ago' },
  { id: 'l-4', name: 'Mohammad zeeshan sheikh', contact: 'mohammadzeeshansheikh0@gmail.com', source: 'host_signup', stage: 'New', next: '—', age: '3d ago' },
  { id: 'l-5', name: 'Diksha Karpe', contact: 'dikshakarpe45@gmail.com', source: 'host_signup', stage: 'New', next: '—', age: '5d ago' },
  { id: 'l-6', name: 'Shubham Datarkar', contact: 'sndatarkar@gmail.com', source: 'host_signup', stage: 'Qualified', next: 'Demo call', age: '3d ago' },
  { id: 'l-7', name: 'DR MANJARI DAKSHINDAS DENTAL CARE', contact: 'manjari@clinic.in', source: 'competitor-leads', stage: 'Overdue', next: 'Call back', age: '9d ago' },
];

export function SalesLeadsPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [leads, setLeads] = useState<LeadRow[]>(INITIAL_LEADS);

  const inspectLead = (lead: LeadRow) => {
    openCardDetail({
      title: lead.name,
      subtitle: `Sales Lead · ${lead.source}`,
      badge: lead.stage,
      badgeTone: lead.stage === 'Overdue' ? 'danger' : 'brand',
      icon: 'user',
      description: `Lead captured via ${lead.source} and currently tracked in the ${lead.stage} stage.`,
      fields: [
        { label: 'Lead ID', value: lead.id, tone: 'mono' },
        { label: 'Stage', value: lead.stage, tone: lead.stage === 'Overdue' ? 'danger' : 'brand' },
        { label: 'Contact', value: lead.contact, tone: 'default' },
        { label: 'Source', value: lead.source, tone: 'mono' },
        { label: 'Next Action', value: lead.next, tone: 'default' },
        { label: 'Added / Age', value: lead.age, tone: 'mono' },
      ],
      bullets: [
        `Recommended next step: ${lead.next}.`,
        'Open the Sales Pipeline to advance this lead across stages or log calls and emails.',
      ],
      actionLabel: 'Open Pipeline',
      actionPath: '/sales/pipeline',
    });
  };
  const [stageFilter, setStageFilter] = useState('All 11008');
  const [viewMode, setViewMode] = useState<'Table' | 'Board' | 'List'>('Table');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newSource, setNewSource] = useState('manual_entry');
  const [newStage, setNewStage] = useState<LeadRow['stage']>('New');
  const [newNext, setNewNext] = useState('Initial outreach');
  const [newNotes, setNewNotes] = useState('');

  const pills = [
    'All 11008',
    'New 11007',
    'Needs follow-up 0',
    'Overdue 500',
    'No response 0',
    'Qualified 1',
    'Subscribed',
    'Has value',
  ];

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (stageFilter.startsWith('New ') && l.stage !== 'New') return false;
      if (stageFilter.startsWith('Qualified') && l.stage !== 'Qualified') return false;
      if (stageFilter.startsWith('Overdue') && l.stage !== 'Overdue') return false;
      if (
        stageFilter.startsWith('Needs follow-up') ||
        stageFilter.startsWith('No response') ||
        stageFilter === 'Subscribed' ||
        stageFilter === 'Has value'
      ) {
        return false;
      }
      return (
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.contact.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q)
      );
    });
  }, [leads, stageFilter, search]);
  const leadsPagination = usePagination(visible, 5, `${stageFilter}|${search}|${viewMode}`);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetLeadForm = () => {
    setNewName('');
    setNewContact('');
    setNewSource('manual_entry');
    setNewStage('New');
    setNewNext('Initial outreach');
    setNewNotes('');
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newContact.trim()) return;
    setLeads((prev) => [
      {
        id: `l-${Date.now()}`,
        name: newName.trim(),
        contact: newContact.trim(),
        source: newSource,
        stage: newStage,
        next: newNext.trim() || 'Initial outreach',
        age: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Added lead "${newName.trim()}"`);
    resetLeadForm();
    setAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Leads
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Manage prospects, follow-ups, and outreach conversations from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => showToast('Exported leads CSV')}
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white inline-flex items-center gap-1.5"
          >
            <FiIcon name="download" size="xs" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => showToast('CSV importer ready')}
            className="h-9 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white inline-flex items-center gap-1.5"
          >
            <FiIcon name="upload" size="xs" />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FiIcon name="plus" size="xs" />
            <span>Add lead</span>
          </button>
        </div>
      </div>

      {/* 4 Lead Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Total Leads"
          value="11,008"
          icon="users"
          tone="blue"
          trend="+13 signups"
          trendDirection="up"
          trendLabel="10,995 competitor"
          sparkline="climb"
        />
        <KpiStatCard
          label="Overdue Follow-ups"
          value={500}
          icon="clock"
          tone="danger"
          trend="Needs review"
          trendDirection="down"
          trendLabel="queued in Sales Desk"
          sparkline="dip"
        />
        <KpiStatCard
          label="Qualified"
          value={1}
          icon="user-check"
          tone="green"
          trend="Active"
          trendDirection="up"
          trendLabel="discovery stage"
          sparkline="up"
        />
        <KpiStatCard
          label="Pipeline Value"
          value="₹0"
          icon="indian-rupee-sign"
          tone="amber"
          trend="0.0%"
          trendDirection="neutral"
          trendLabel="conversion rate"
          sparkline="flat"
        />
      </div>

      <FormModal
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={handleAddLead}
        title="Add New Lead"
        subtitle="Save a prospect so your team can follow up and move them into the pipeline."
        icon="user-add"
        submitLabel="Save Lead"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Full Name or Business *</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Dr. Kavita Joshi"
              className={formInputClass}
            />
          </div>
          <div>
            <label className={formLabelClass}>Email or Phone *</label>
            <input
              type="text"
              required
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              placeholder="kavita@clinic.com or +91..."
              className={formInputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Where did they come from?</label>
            <select
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              className={formInputClass}
            >
              <option value="manual_entry">Manual entry</option>
              <option value="website_signup">Website signup</option>
              <option value="competitor_list">Competitor list</option>
              <option value="cold_call">Cold call</option>
              <option value="referral">Referral</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Starting Stage</label>
            <select
              value={newStage}
              onChange={(e) => setNewStage(e.target.value as LeadRow['stage'])}
              className={formInputClass}
            >
              <option value="New">New</option>
              <option value="Qualified">Qualified</option>
              <option value="Overdue">Needs urgent follow-up</option>
            </select>
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Next Step</label>
          <input
            type="text"
            value={newNext}
            onChange={(e) => setNewNext(e.target.value)}
            placeholder="e.g. Send welcome email and book a 10-min call"
            className={formInputClass}
          />
        </div>

        <div>
          <label className={formLabelClass}>Notes (Optional)</label>
          <textarea
            rows={2}
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Anything helpful to remember about this person..."
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      {/* Filter Segmented Strip + View Mode + Search */}
      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {pills.map((pill) => {
            const active = stageFilter === pill;
            return (
              <button
                key={pill}
                type="button"
                onClick={() => setStageFilter(pill)}
                className={`h-7 px-3 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#960d32] text-white'
                    : 'bg-[#fbf5f3] dark:bg-[#1b070d] text-[#4d3634] dark:text-[#d9c4c0] border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#e0506f]'
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
            {(['Table', 'Board', 'List'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  if (viewMode !== m) {
                    setViewMode(m);
                    showToast(`Switched leads view to ${m}`, 'info');
                  }
                }}
                className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap ${
                  viewMode === m
                    ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <div className="relative w-full sm:w-72">
              <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, source, or contact..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
              />
            </div>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="pt-2 border-t border-[#f5ecea] dark:border-[#3a121f] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#960d32] dark:text-[#ff9fb0]">
              {selectedIds.length} leads selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  showToast(`Enrolled ${selectedIds.length} leads in New Lead nurture`);
                  setSelectedIds([]);
                }}
                className="h-7 px-3 rounded-md bg-[#960d32] text-white text-[11px] font-semibold"
              >
                Enroll in sequence
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="h-7 px-2.5 rounded-md border border-[#ebdcd9] dark:border-[#4d202b] text-[11px]"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Mode Content */}
      {visible.length === 0 ? (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-14 px-4 text-center space-y-2">
          <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
            No leads in {stageFilter}
          </div>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
            Reset the stage filter or clear your search query to view active leads.
          </p>
        </section>
      ) : viewMode === 'Board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['New', 'Qualified', 'Overdue'] as const).map((stage) => {
            const colLeads = visible.filter((l) => l.stage === stage);
            return (
              <div
                key={stage}
                className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2b0a14] dark:text-white">{stage}</span>
                  <span className="font-mono text-xs text-[#8c716d]">{colLeads.length}</span>
                </div>
                {colLeads.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#8c716d]">Empty</div>
                ) : (
                  <div className="space-y-2">
                    {colLeads.map((lead) => (
                      <div
                        key={lead.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => inspectLead(lead)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inspectLead(lead);
                          }
                        }}
                        className="p-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] cursor-pointer space-y-1"
                      >
                        <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">
                          {lead.name}
                        </div>
                        <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate">
                          {lead.contact}
                        </div>
                        <div className="text-[10px] font-mono text-[#8c716d]">
                          {lead.source} · {lead.age}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : viewMode === 'List' ? (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {leadsPagination.pageItems.map((lead) => (
              <div
                key={lead.id}
                role="button"
                tabIndex={0}
                onClick={() => inspectLead(lead)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    inspectLead(lead);
                  }
                }}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">{lead.name}</div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                    {lead.contact} · {lead.source} · {lead.age}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]">
                    {lead.stage}
                  </span>
                  <span className="text-xs text-[#960d32] dark:text-[#ff9fb0] font-medium">View →</span>
                </div>
              </div>
            ))}
          </div>
          <PaginationBar
            page={leadsPagination.page}
            pageSize={leadsPagination.pageSize}
            totalItems={leadsPagination.totalItems}
            totalPages={leadsPagination.totalPages}
            onPageChange={leadsPagination.setPage}
            onPageSizeChange={leadsPagination.setPageSize}
            itemLabel="leads"
          />
        </section>
      ) : (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
                <tr>
                  <th className="px-4 py-2.5 w-8"></th>
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Source</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5">Last Activity</th>
                  <th className="px-4 py-2.5 text-right">Next action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
                {leadsPagination.pageItems.map((lead) => (
                  <tr
                    key={lead.id}
                    tabIndex={0}
                    onClick={() => inspectLead(lead)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inspectLead(lead);
                      }
                    }}
                    className="hover:bg-[#fdf2f4]/50 dark:hover:bg-[#3d0516]/40 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        className="accent-[#960d32]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#2b0a14] dark:text-white">{lead.name}</div>
                      <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">{lead.contact}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#6b524f] dark:text-[#d9c4c0]">
                      {lead.source}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          lead.stage === 'Qualified'
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : lead.stage === 'Overdue'
                            ? 'bg-[#fde8e6] dark:bg-[#3f1412] text-[#b42318] dark:text-[#fca5a5]'
                            : 'bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {lead.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#8c716d]">{lead.age}</td>
                    <td className="px-4 py-3 text-right text-[#6b524f] dark:text-[#d9c4c0]">
                      {lead.next}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={leadsPagination.page}
            pageSize={leadsPagination.pageSize}
            totalItems={leadsPagination.totalItems}
            totalPages={leadsPagination.totalPages}
            onPageChange={leadsPagination.setPage}
            onPageSizeChange={leadsPagination.setPageSize}
            itemLabel="leads"
          />
        </section>
      )}
    </div>
  );
}

interface PipelineActivity {
  id: string;
  title: string;
  time: string;
  color: string;
}

interface PipelineCard {
  id: string;
  name: string;
  source: string;
  owner: string;
  age: string;
  stage: string;
  avatarBg: string;
  avatarText: string;
  activities: PipelineActivity[];
}

const PRESALE_STAGES = ['New', 'Contacted', 'Qualified', 'Demo', 'Subscribed'];
const RELATIONS_STAGES = ['Onboarded', 'First Booking', 'Repeat Host', 'Advocate', 'VIP'];
const MARKETING_STAGES = ['Subscribed', 'Nurturing', 'Re-engaged', 'Dormant', 'Reactivated'];
const EXIT_STAGES = ['Paused', 'Churned', 'Lost Price', 'Competitor', 'Archived'];

const STAGE_ACCENTS = [
  { bar: '#3b82f6', dot: '#3b82f6' },
  { bar: '#f59e0b', dot: '#f59e0b' },
  { bar: '#10b981', dot: '#10b981' },
  { bar: '#7c3aed', dot: '#7c3aed' },
  { bar: '#e11d48', dot: '#e11d48' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  { bg: 'bg-[#fde7ee] dark:bg-[#4a1626]', text: 'text-[#960d32] dark:text-[#ffb4c4]' },
  { bg: 'bg-[#e6f0ff] dark:bg-[#17284a]', text: 'text-[#2563eb] dark:text-[#93c5fd]' },
  { bg: 'bg-[#e2f5ec] dark:bg-[#133524]', text: 'text-[#17603c] dark:text-[#86efac]' },
  { bg: 'bg-[#f1e9ff] dark:bg-[#2c194a]', text: 'text-[#6d28d9] dark:text-[#c4b5fd]' },
  { bg: 'bg-[#fef2db] dark:bg-[#422e0c]', text: 'text-[#b45309] dark:text-[#fcd34d]' },
];

export function SalesPipelinePage() {
  const { showToast } = useAdmin();
  const [boardTab, setBoardTab] = useState<'Presale' | 'Relations' | 'Marketing' | 'Exit'>('Presale');
  const [ownerFilter, setOwnerFilter] = useState('Anyone');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortNewest, setSortNewest] = useState(true);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  useBodyScrollLock(Boolean(selectedCardId));
  const [noteDraft, setNoteDraft] = useState('');
  const [addingLead, setAddingLead] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadSource, setNewLeadSource] = useState('Website');
  const [newLeadStage, setNewLeadStage] = useState('New');
  const [cards, setCards] = useState<PipelineCard[]>([
    {
      id: 'p-1',
      name: 'Sakshi Milmile',
      source: 'Website',
      owner: 'Zeeshan',
      age: '3d ago',
      stage: 'New',
      avatarBg: AVATAR_TONES[0].bg,
      avatarText: AVATAR_TONES[0].text,
      activities: [{ id: 'a-1', title: 'Lead added to New', time: '3d ago', color: '#3b82f6' }],
    },
    {
      id: 'p-2',
      name: 'Shruti Hinge',
      source: 'Instagram',
      owner: 'Zeeshan',
      age: '3d ago',
      stage: 'New',
      avatarBg: AVATAR_TONES[1].bg,
      avatarText: AVATAR_TONES[1].text,
      activities: [{ id: 'a-2', title: 'Lead captured from Instagram', time: '3d ago', color: '#3b82f6' }],
    },
    {
      id: 'p-3',
      name: 'Aastha Dadure',
      source: 'Website',
      owner: 'Ananya',
      age: '3d ago',
      stage: 'New',
      avatarBg: AVATAR_TONES[2].bg,
      avatarText: AVATAR_TONES[2].text,
      activities: [{ id: 'a-3', title: 'Lead added to New', time: '3d ago', color: '#3b82f6' }],
    },
    {
      id: 'p-4',
      name: 'Mohammad zeeshan sheikh',
      source: 'Referral',
      owner: 'Zeeshan',
      age: '3d ago',
      stage: 'New',
      avatarBg: AVATAR_TONES[3].bg,
      avatarText: AVATAR_TONES[3].text,
      activities: [{ id: 'a-4', title: 'Referral lead created', time: '3d ago', color: '#3b82f6' }],
    },
    {
      id: 'p-5',
      name: 'Shubham Datarkar',
      source: 'Webinar',
      owner: 'Zeeshan',
      age: '3d ago',
      stage: 'Qualified',
      avatarBg: AVATAR_TONES[4].bg,
      avatarText: AVATAR_TONES[4].text,
      activities: [
        { id: 'a-5b', title: 'Moved to Qualified', time: '3d ago', color: '#10b981' },
        { id: 'a-5a', title: 'Lead added to New', time: '3d ago', color: '#3b82f6' },
      ],
    },
    {
      id: 'r-1',
      name: 'Aastha Nikhare',
      source: 'Website',
      owner: 'Ananya',
      age: '2d ago',
      stage: 'Onboarded',
      avatarBg: AVATAR_TONES[1].bg,
      avatarText: AVATAR_TONES[1].text,
      activities: [{ id: 'ar-1', title: 'Completed onboarding', time: '2d ago', color: '#10b981' }],
    },
    {
      id: 'r-2',
      name: 'Tithi',
      source: 'Referral',
      owner: 'Zeeshan',
      age: '5d ago',
      stage: 'First Booking',
      avatarBg: AVATAR_TONES[0].bg,
      avatarText: AVATAR_TONES[0].text,
      activities: [{ id: 'ar-2', title: 'First paid booking received', time: '5d ago', color: '#f59e0b' }],
    },
  ]);

  const activeStages =
    boardTab === 'Relations'
      ? RELATIONS_STAGES
      : boardTab === 'Marketing'
      ? MARKETING_STAGES
      : boardTab === 'Exit'
      ? EXIT_STAGES
      : PRESALE_STAGES;

  const filteredCards = useMemo(() => {
    const base = cards.filter((c) => {
      if (!activeStages.includes(c.stage)) return false;
      if (ownerFilter !== 'Anyone' && c.owner !== ownerFilter) return false;
      if (sourceFilter !== 'All' && c.source !== sourceFilter) return false;
      return true;
    });
    return sortNewest ? base : base.slice().reverse();
  }, [cards, activeStages, ownerFilter, sourceFilter, sortNewest]);

  const selectedCard = useMemo(
    () => cards.find((c) => c.id === selectedCardId) ?? null,
    [cards, selectedCardId]
  );

  const selectedStageIdx = selectedCard ? activeStages.indexOf(selectedCard.stage) : -1;

  const advanceCard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const idx = activeStages.indexOf(c.stage);
        if (idx === -1 || idx >= activeStages.length - 1) return c;
        const nextStage = activeStages[idx + 1];
        const accent = STAGE_ACCENTS[(idx + 1) % STAGE_ACCENTS.length].dot;
        showToast(`Moved ${c.name} → ${nextStage}`);
        return {
          ...c,
          stage: nextStage,
          age: 'Just now',
          activities: [
            { id: `act-${Date.now()}`, title: `Moved to ${nextStage}`, time: 'Just now', color: accent },
            ...c.activities,
          ],
        };
      })
    );
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard || !noteDraft.trim()) return;
    const text = noteDraft.trim();
    setCards((prev) =>
      prev.map((c) =>
        c.id === selectedCard.id
          ? {
              ...c,
              activities: [
                { id: `note-${Date.now()}`, title: text, time: 'Just now', color: '#960d32' },
                ...c.activities,
              ],
            }
          : c
      )
    );
    setNoteDraft('');
    showToast(`Note saved for ${selectedCard.name}`);
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim()) return;
    const tone = AVATAR_TONES[cards.length % AVATAR_TONES.length];
    const targetStage = activeStages.includes(newLeadStage) ? newLeadStage : activeStages[0];
    const newId = `p-${Date.now()}`;
    setCards((prev) => [
      {
        id: newId,
        name: newLeadName.trim(),
        source: newLeadSource,
        owner: 'Zeeshan',
        age: 'Just now',
        stage: targetStage,
        avatarBg: tone.bg,
        avatarText: tone.text,
        activities: [{ id: `act-${Date.now()}`, title: `Lead added to ${targetStage}`, time: 'Just now', color: '#3b82f6' }],
      },
      ...prev,
    ]);
    showToast(`Added "${newLeadName.trim()}" to ${targetStage}`);
    setNewLeadName('');
    setAddingLead(false);
    setSelectedCardId(newId);
  };

  return (
    <div className="space-y-5">
      {/* Header matching PDF Pages 1 & 2 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Pipeline
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
            {boardTab} · move leads across stages with full activity tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Pipeline boards"
            className="inline-flex bg-[#f5ecea] dark:bg-[#2a0e18] p-1 rounded-xl text-xs font-medium border border-[#ebdcd9]/70 dark:border-[#4d202b]"
          >
            {(['Presale', 'Relations', 'Marketing', 'Exit'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={boardTab === t}
                onClick={() => {
                  setBoardTab(t);
                  setSelectedCardId(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  boardTab === t
                    ? 'bg-white dark:bg-[#4d1425] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                    : 'text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setNewLeadStage(activeStages[0]);
              setAddingLead(true);
            }}
            className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FiIcon name="plus" size="xs" />
            <span>Add lead</span>
          </button>
        </div>
      </div>

      {/* Filter & View Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#2b0a14] dark:text-white tabular-nums mr-1">
            {boardTab === 'Presale' ? '11,008 open leads' : `${filteredCards.length} open leads`}
          </span>

          <select
            aria-label="Filter by owner"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#4d3634] dark:text-[#e6d5d2] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          >
            <option value="Anyone">Owner: Anyone</option>
            <option value="Zeeshan">Owner: Zeeshan</option>
            <option value="Ananya">Owner: Ananya</option>
          </select>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#4d3634] dark:text-[#e6d5d2] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40"
          >
            <option value="All">Source: All</option>
            <option value="Website">Website</option>
            <option value="Instagram">Instagram</option>
            <option value="Webinar">Webinar</option>
            <option value="Referral">Referral</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSortNewest((v) => !v)}
            className="h-8 px-3 rounded-lg bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] text-xs font-medium text-[#4d3634] dark:text-[#e6d5d2] hover:border-[#960d32] transition-colors inline-flex items-center gap-1.5"
          >
            <FiIcon name="sort-alt" size="xs" />
            <span>{sortNewest ? 'Newest first' : 'Oldest first'}</span>
          </button>

          <div className="inline-flex bg-[#f5ecea] dark:bg-[#2a0e18] p-0.5 rounded-lg border border-[#ebdcd9]/70 dark:border-[#4d202b]">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              aria-label="Board view"
              className={`h-7 px-2 rounded-md text-xs transition-colors ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-[#4d1425] text-[#960d32] dark:text-[#ff9fb0] shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96]'
              }`}
            >
              <FiIcon name="apps" size="xs" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`h-7 px-2 rounded-md text-xs transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#4d1425] text-[#960d32] dark:text-[#ff9fb0] shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96]'
              }`}
            >
              <FiIcon name="list" size="xs" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Lead Modal */}
      <FormModal
        open={addingLead}
        onClose={() => setAddingLead(false)}
        onSubmit={handleAddLead}
        title="Add Pipeline Lead"
        subtitle={`Create a new lead directly inside the ${boardTab} board.`}
        icon="user-add"
        submitLabel="Add Lead"
      >
        <div>
          <label className={formLabelClass}>Lead Name *</label>
          <input
            type="text"
            required
            value={newLeadName}
            onChange={(e) => setNewLeadName(e.target.value)}
            placeholder="e.g. Rohan Deshmukh"
            className={formInputClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Source</label>
            <select
              value={newLeadSource}
              onChange={(e) => setNewLeadSource(e.target.value)}
              className={formInputClass}
            >
              <option>Website</option>
              <option>Instagram</option>
              <option>Webinar</option>
              <option>Referral</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Initial Stage</label>
            <select
              value={newLeadStage}
              onChange={(e) => setNewLeadStage(e.target.value)}
              className={formInputClass}
            >
              {activeStages.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FormModal>

      {/* Main Board / List */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
          {activeStages.map((stageName, stageIdx) => {
            const colCards = filteredCards.filter((c) => c.stage === stageName);
            const displayCount = stageName === 'New' && ownerFilter === 'Anyone' && sourceFilter === 'All' ? 11007 : colCards.length;
            const accent = STAGE_ACCENTS[stageIdx % STAGE_ACCENTS.length];
            const nextStage = stageIdx < activeStages.length - 1 ? activeStages[stageIdx + 1] : null;

            return (
              <div
                key={stageName}
                className="rounded-2xl bg-[#f4ece9]/85 dark:bg-[#220a12] border border-[#ebdcd9] dark:border-[#3e1622] overflow-hidden flex flex-col"
              >
                {/* Colored top stage accent bar (PDF Page 1) */}
                <div className="h-[3px] w-full" style={{ backgroundColor: accent.bar }} />

                <div className="p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: accent.dot }}
                      />
                      <span className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                        {stageName}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#6b524f] dark:text-[#d9c4c0] bg-white/80 dark:bg-[#36111d] px-1.5 py-0.5 rounded-md tabular-nums">
                        {displayCount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNewLeadStage(stageName);
                        setAddingLead(true);
                      }}
                      aria-label={`Add lead to ${stageName}`}
                      className="w-6 h-6 rounded-md flex items-center justify-center text-[#8c716d] hover:text-[#2b0a14] dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#3a121f] transition-colors"
                    >
                      <FiIcon name="plus" size="xs" />
                    </button>
                  </div>

                  {colCards.length === 0 ? (
                    <div className="py-10 px-3 text-center rounded-xl border border-dashed border-[#dfd0cc] dark:border-[#491b28] text-[11px] text-[#8c716d] dark:text-[#9c8480]">
                      <div className="font-medium text-[#6b524f] dark:text-[#b39a96]">No leads yet</div>
                      <div className="mt-0.5">Drag or advance a lead here</div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {colCards.map((c) => {
                        const isSelected = selectedCardId === c.id;
                        return (
                          <article
                            key={c.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedCardId(c.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedCardId(c.id);
                              }
                            }}
                            className={`rounded-xl bg-white dark:bg-[#2a0d17] border p-3 space-y-3 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#960d32] ring-2 ring-[#960d32]/20 dark:border-[#ff8ea3]'
                                : 'border-[#ebdcd9] dark:border-[#471c28] hover:border-[#d4a5b0] dark:hover:border-[#78263d]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${c.avatarBg} ${c.avatarText}`}
                              >
                                {getInitials(c.name)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-1.5">
                                  <h3 className="text-xs font-bold text-[#2b0a14] dark:text-white leading-snug truncate">
                                    {c.name}
                                  </h3>
                                  <span className="text-[#8c716d] dark:text-[#b39a96] shrink-0">
                                    <FiIcon name="info" size="xs" />
                                  </span>
                                </div>
                                <div className="text-[10.5px] text-[#8c716d] dark:text-[#b39a96] mt-0.5 truncate">
                                  {c.source} · {c.age}
                                </div>
                              </div>
                            </div>

                            <div
                              className="flex items-center justify-between gap-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Call ${c.name}`}
                                  onClick={() => showToast(`Calling ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#960d32] hover:border-[#960d32]/50 flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="phone-flip" size="xs" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Email ${c.name}`}
                                  onClick={() => showToast(`Emailing ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#960d32] hover:border-[#960d32]/50 flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="envelope" size="xs" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`WhatsApp ${c.name}`}
                                  onClick={() => showToast(`WhatsApp sent to ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#17603c] hover:border-[#1f7a4d]/50 flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="comment" size="xs" />
                                </button>
                              </div>

                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => advanceCard(c.id)}
                                  className="h-7 px-2.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                                >
                                  <span>{nextStage}</span>
                                  <span aria-hidden="true">→</span>
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {stageName === 'New' && displayCount > colCards.length && (
                    <button
                      type="button"
                      onClick={() => showToast('Loaded preview batch — use Filters to narrow 11,003 leads')}
                      className="w-full py-2 rounded-xl border border-dashed border-[#dcc9c4] dark:border-[#4f1e2c] text-[11.5px] font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:bg-white/60 dark:hover:bg-[#310f1a] transition-colors"
                    >
                      Show {(displayCount - colCards.length).toLocaleString('en-IN')} more
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <section className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] border-b border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96]">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {filteredCards.map((c) => {
                const idx = activeStages.indexOf(c.stage);
                const next = idx >= 0 && idx < activeStages.length - 1 ? activeStages[idx + 1] : null;
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCardId(c.id)}
                    className="hover:bg-[#fbf5f3]/70 dark:hover:bg-[#2e0e18] cursor-pointer"
                  >
                    <td className="px-4 py-3 flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${c.avatarBg} ${c.avatarText}`}
                      >
                        {getInitials(c.name)}
                      </span>
                      <span className="font-semibold text-[#2b0a14] dark:text-white">{c.name}</span>
                    </td>
                    <td className="px-4 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{c.source}</td>
                    <td className="px-4 py-3 text-[#6b524f] dark:text-[#d9c4c0]">{c.owner}</td>
                    <td className="px-4 py-3 font-medium text-[#960d32] dark:text-[#ff9fb0]">{c.stage}</td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {next ? (
                        <button
                          type="button"
                          onClick={() => advanceCard(c.id)}
                          className="h-7 px-2.5 rounded-lg bg-[#960d32] text-white text-[11px] font-semibold"
                        >
                          {next} →
                        </button>
                      ) : (
                        <span className="text-[#8c716d]">Final</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* Docked Right-Side Lead Detail & Activity Inspector Panel (PDF Page 2) */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCard.name}
        >
          <div
            className="fixed inset-0 bg-[#1b070d]/40 dark:bg-black/60 backdrop-blur-[1.5px]"
            onClick={() => setSelectedCardId(null)}
          />
          <aside className="drawer-slide-in relative z-10 h-full w-full max-w-[400px] bg-white dark:bg-[#1f0810] border-l border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl flex flex-col overflow-hidden">
            <header className="px-5 py-5 border-b border-[#ebdcd9] dark:border-[#3d1722] flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${selectedCard.avatarBg} ${selectedCard.avatarText}`}
                >
                  {getInitials(selectedCard.name)}
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[#2b0a14] dark:text-white truncate">
                    {selectedCard.name}
                  </h2>
                  <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
                    {selectedCard.stage} · added {selectedCard.age}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCardId(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6b524f] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f]"
                aria-label="Close lead inspector"
              >
                <FiIcon name="cross-small" size="md" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-6 text-xs">
              {/* Quick Contact Row */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Call', icon: 'phone-flip', msg: `Calling ${selectedCard.name}` },
                  { label: 'Email', icon: 'envelope', msg: `Emailing ${selectedCard.name}` },
                  { label: 'WhatsApp', icon: 'comment', msg: `WhatsApp opened for ${selectedCard.name}` },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => showToast(btn.msg)}
                    className="py-3 rounded-xl border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#2a0d17] hover:border-[#960d32] flex flex-col items-center gap-1.5 text-[#2b0a14] dark:text-white font-semibold transition-colors"
                  >
                    <FiIcon name={btn.icon} size="sm" />
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>

              {/* Stage Progress Indicator */}
              <section className="space-y-3">
                <div className="text-[11px] font-semibold tracking-wider text-[#8c716d] dark:text-[#9c8480] uppercase">
                  Stage
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {activeStages.map((st, idx) => (
                    <div
                      key={st}
                      title={st}
                      className="h-1.5 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          idx <= selectedStageIdx
                            ? STAGE_ACCENTS[idx % STAGE_ACCENTS.length].bar
                            : '#ebdcd9',
                        opacity: idx <= selectedStageIdx ? 1 : 0.35,
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
                  Step {Math.max(1, selectedStageIdx + 1)} of {activeStages.length}
                  {selectedStageIdx >= 0 && selectedStageIdx < activeStages.length - 1
                    ? ` · next is ${activeStages[selectedStageIdx + 1]}`
                    : ' · final stage'}
                </p>

                {selectedStageIdx >= 0 && selectedStageIdx < activeStages.length - 1 && (
                  <button
                    type="button"
                    onClick={() => advanceCard(selectedCard.id)}
                    className="w-full h-10 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors"
                  >
                    Move to {activeStages[selectedStageIdx + 1]} →
                  </button>
                )}
              </section>

              {/* Activity Timeline */}
              <section className="space-y-3 pt-2 border-t border-[#f0e5e2] dark:border-[#34121d]">
                <div className="text-[11px] font-semibold tracking-wider text-[#8c716d] dark:text-[#9c8480] uppercase">
                  Activity
                </div>
                <div className="space-y-3.5 relative pl-4">
                  <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-px bg-[#ebdcd9] dark:bg-[#3f1823]" />
                  {selectedCard.activities.map((act) => (
                    <div key={act.id} className="relative">
                      <span
                        className="absolute -left-[15.5px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-white dark:ring-[#1f0810]"
                        style={{ backgroundColor: act.color }}
                      />
                      <div className="font-semibold text-[#2b0a14] dark:text-white leading-snug">
                        {act.title}
                      </div>
                      <div className="text-[11px] text-[#8c716d] dark:text-[#9c8480] mt-0.5">
                        {act.time}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Live Add a Note Composer */}
              <form onSubmit={handleSaveNote} className="space-y-2.5 pt-2 border-t border-[#f0e5e2] dark:border-[#34121d]">
                <label className="block text-[11px] font-semibold tracking-wider text-[#8c716d] dark:text-[#9c8480] uppercase">
                  Add a note
                </label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="What did you discuss?"
                  className="w-full p-3 rounded-xl bg-[#fbf5f3] dark:bg-[#2a0d17] border border-[#ebdcd9] dark:border-[#471c28] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!noteDraft.trim()}
                    className="h-9 px-4 rounded-lg bg-[#2b0a14] dark:bg-[#3d1722] hover:bg-[#4a1220] disabled:opacity-40 text-white text-xs font-semibold transition-colors"
                  >
                    Save note
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}


export function SalesFollowUpsPage() {
  const { showToast } = useAdmin();
  const [tab, setTab] = useState<'Due Today' | 'Overdue' | 'Completed'>('Due Today');
  const [items, setItems] = useState<Array<{ id: string; lead: string; note: string; due: string }>>([]);
  const [adding, setAdding] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [channel, setChannel] = useState<'Call' | 'WhatsApp' | 'Email' | 'Demo'>('Call');
  const [dueDate, setDueDate] = useState('2026-12-19');
  const [dueTime, setDueTime] = useState('16:00');
  const [priority, setPriority] = useState<'Normal' | 'High' | 'Low'>('Normal');
  const [note, setNote] = useState('');

  const resetFollowUp = () => {
    setLeadName('');
    setChannel('Call');
    setDueDate('2026-12-19');
    setDueTime('16:00');
    setPriority('Normal');
    setNote('');
  };

  const addFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim()) return;
    const dueLabel = `${dueDate || 'Today'} · ${dueTime || '16:00'} · ${channel} (${priority})`;
    setItems((prev) => [
      {
        id: `fu-${Date.now()}`,
        lead: leadName.trim(),
        note: note.trim() || `${channel} check-in`,
        due: dueLabel,
      },
      ...prev,
    ]);
    setTab('Due Today');
    resetFollowUp();
    setAdding(false);
    showToast('Scheduled follow-up reminder');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Follow-ups
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5 tabular-nums">
            {items.length} open scheduled tasks
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <FiIcon name="plus" size="xs" />
          <span>Schedule follow-up</span>
        </button>
      </div>

      {/* 3 Follow-up Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiStatCard
          label="Due Today"
          value={items.length}
          icon="calendar-clock"
          tone="green"
          trend="On schedule"
          trendDirection="up"
          trendLabel="inbox zero target"
          sparkline="steady"
        />
        <KpiStatCard
          label="Overdue Personal"
          value={0}
          icon="triangle-warning"
          tone="brand"
          trend="0 overdue"
          trendDirection="up"
          trendLabel="all SLA checks green"
          sparkline="flat"
        />
        <KpiStatCard
          label="Completed (7d)"
          value={12}
          icon="check-circle"
          tone="blue"
          trend="100% logged"
          trendDirection="up"
          trendLabel="in last 7 days"
          sparkline="climb"
        />
      </div>

      <FormModal
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={addFollowUp}
        title="Schedule Follow-up"
        subtitle="Set a reminder so you never miss a call, message, or demo."
        icon="calendar-clock"
        submitLabel="Add Task"
      >
        <div>
          <label className={formLabelClass}>Lead or Contact Name *</label>
          <input
            type="text"
            required
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            placeholder="e.g. Shubham Datarkar"
            className={formInputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Type</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as 'Call' | 'WhatsApp' | 'Email' | 'Demo')}
              className={formInputClass}
            >
              <option value="Call">Phone Call</option>
              <option value="WhatsApp">WhatsApp Message</option>
              <option value="Email">Email</option>
              <option value="Demo">Live Demo</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'Normal' | 'High' | 'Low')}
              className={formInputClass}
            >
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={`${formInputClass} font-mono`}
            />
          </div>
          <div>
            <label className={formLabelClass}>Time</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className={`${formInputClass} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Task Note *</label>
          <textarea
            rows={3}
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Send onboarding checklist and confirm first session slot"
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
        {(['Due Today', 'Overdue', 'Completed'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              tab === t
                ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                : 'text-[#6b524f] dark:text-[#b39a96]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {items.length === 0 || tab !== 'Due Today' ? (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-4 text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-full bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] flex items-center justify-center">
            <FiIcon name="calendar-clock" size="lg" />
          </div>
          <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">All clear</div>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
            No follow-ups pending in {tab}.
          </p>
        </section>
      ) : (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
          {items.map((it) => (
            <div key={it.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">{it.lead}</div>
                <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                  {it.note} · {it.due}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setItems((prev) => prev.filter((x) => x.id !== it.id));
                  showToast(`Completed follow-up for ${it.lead}`);
                }}
                className="h-7 px-3 rounded-md bg-[#17603c] text-white text-[11px] font-semibold"
              >
                Done
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

interface DeskMessage {
  id: string;
  sender: 'lead' | 'you';
  text: string;
  time: string;
  isNew?: boolean;
}

interface DeskLeadItem {
  id: string;
  name: string;
  score: number;
  intent: 'high' | 'low';
  snippet: string;
  time: string;
  channel: 'WhatsApp' | 'Email';
  unread?: boolean;
  nextAction: string;
  messages: DeskMessage[];
}

interface DeskQueueGroup {
  key: 'replies' | 'attention' | 'followups' | 'intent' | 'activation';
  title: string;
  count: number;
  subtitle: string;
  icon: string;
  items: DeskLeadItem[];
}

const INITIAL_DESK_QUEUES: DeskQueueGroup[] = [
  {
    key: 'replies',
    title: 'Replies',
    count: 6,
    subtitle: '3 new · leads who wrote back',
    icon: 'comment',
    items: [
      {
        id: 'r1',
        name: 'Shubham Datarkar',
        score: 82,
        intent: 'high',
        snippet: '11 am works. Please send the meeting link.',
        time: '12m',
        channel: 'WhatsApp',
        unread: true,
        nextAction: 'Human contact · High intent',
        messages: [
          { id: 'm1', sender: 'lead', text: 'Hi! I attended the webinar. Can we set up a demo this week?', time: '10:12 am' },
          { id: 'm2', sender: 'you', text: 'Hi Shubham, happy to. Does Tuesday at 11 am work for you?', time: '10:20 am' },
          { id: 'm3', sender: 'lead', text: '11 am works. Please send the meeting link.', time: '10:41 am', isNew: true },
        ],
      },
      {
        id: 'r2',
        name: 'Aastha Nikhare',
        score: 18,
        intent: 'low',
        snippet: 'Please share the pricing details and a sample report.',
        time: '1h',
        channel: 'Email',
        nextAction: 'Send pricing overview',
        messages: [
          { id: 'm4', sender: 'lead', text: 'Please share the pricing details and a sample report.', time: '09:30 am', isNew: true },
        ],
      },
      {
        id: 'r3',
        name: 'Shruti Hinge',
        score: 0,
        intent: 'low',
        snippet: 'I am busy this week. Can you call me on Monday?',
        time: '3h',
        channel: 'WhatsApp',
        unread: true,
        nextAction: 'Schedule Monday callback',
        messages: [
          { id: 'm5', sender: 'lead', text: 'I am busy this week. Can you call me on Monday?', time: '07:45 am', isNew: true },
        ],
      },
      {
        id: 'r4',
        name: "Dr. Sallee's Clinic",
        score: 37,
        intent: 'low',
        snippet: 'Not right now, please check back next month.',
        time: 'Yesterday',
        channel: 'WhatsApp',
        nextAction: 'Move to nurture sequence',
        messages: [
          { id: 'm6', sender: 'lead', text: 'Not right now, please check back next month.', time: 'Yesterday' },
        ],
      },
      {
        id: 'r5',
        name: 'Dr. Ekta Dental Care, Dharampeth',
        score: 13,
        intent: 'low',
        snippet: 'Thanks, we will let you know.',
        time: '2d',
        channel: 'Email',
        nextAction: 'Follow up in 5 days',
        messages: [
          { id: 'm7', sender: 'lead', text: 'Thanks, we will let you know.', time: '2d ago' },
        ],
      },
      {
        id: 'r6',
        name: 'DR MANJARI DAKSHINDAS DENTAL CARE',
        score: 13,
        intent: 'low',
        snippet: 'Please send the details on email.',
        time: '2d',
        channel: 'WhatsApp',
        nextAction: 'Send brochure email',
        messages: [
          { id: 'm8', sender: 'lead', text: 'Please send the details on email.', time: '2d ago' },
        ],
      },
    ],
  },
  {
    key: 'attention',
    title: 'Needs Attention',
    count: 200,
    subtitle: 'Start here, the most urgent',
    icon: 'triangle-warning',
    items: [
      {
        id: 'd1',
        name: 'DR MANJARI DAKSHINDAS DENTAL CARE',
        score: 13,
        intent: 'low',
        snippet: 'Follow-up overdue · Enroll: New Lead nurture',
        time: '4h',
        channel: 'WhatsApp',
        unread: true,
        nextAction: 'Enroll: New Lead nurture',
        messages: [
          { id: 'dm1', sender: 'you', text: 'Checking in regarding your clinic booking page setup.', time: '2d ago' },
        ],
      },
      {
        id: 'd2',
        name: 'Dr. Ekta Dental Care, Dharampeth',
        score: 13,
        intent: 'low',
        snippet: 'Follow-up overdue · Enroll: New Lead nurture',
        time: '6h',
        channel: 'Email',
        nextAction: 'Enroll: New Lead nurture',
        messages: [
          { id: 'dm2', sender: 'you', text: 'Shared Meeticulous setup walkthrough and pricing sheet.', time: '3d ago' },
        ],
      },
    ],
  },
  {
    key: 'followups',
    title: 'Follow-ups due',
    count: 200,
    subtitle: 'Due today or overdue',
    icon: 'calendar-clock',
    items: [
      {
        id: 'd4',
        name: 'Aastha Nikhare',
        score: 18,
        intent: 'low',
        snippet: 'Scheduled check-in for Pro plan trial',
        time: 'Today',
        channel: 'Email',
        nextAction: 'Enroll: New Lead nurture',
        messages: [
          { id: 'dm4', sender: 'you', text: 'Hi Aastha, happy to walk you through Pro features whenever ready.', time: 'Yesterday' },
        ],
      },
    ],
  },
  {
    key: 'intent',
    title: 'High Intent',
    count: 1,
    subtitle: 'Strong buying signals, unclaimed',
    icon: 'bolt',
    items: [
      {
        id: 'd7',
        name: 'Shubham Datarkar',
        score: 82,
        intent: 'high',
        snippet: 'High intent (score 82) · Requested meeting link',
        time: '12m',
        channel: 'WhatsApp',
        unread: true,
        nextAction: 'Human contact · High intent',
        messages: [
          { id: 'dm7', sender: 'lead', text: 'Can we finalize the demo slot today?', time: '12m ago', isNew: true },
        ],
      },
    ],
  },
  {
    key: 'activation',
    title: 'Activation',
    count: 9,
    subtitle: 'Signed up, help them go live',
    icon: 'user-check',
    items: [
      {
        id: 'd8',
        name: 'Mohammad zeeshan sheikh',
        score: 0,
        intent: 'low',
        snippet: 'Live — no booking yet · Offer setup help',
        time: '1d',
        channel: 'WhatsApp',
        nextAction: 'Nudge first service listing',
        messages: [
          { id: 'dm8', sender: 'you', text: 'Welcome aboard! Want help publishing your first 1:1 session?', time: '1d ago' },
        ],
      },
    ],
  },
];

export function SalesDeskPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [queues, setQueues] = useState<DeskQueueGroup[]>(INITIAL_DESK_QUEUES);
  const [activeQueueKey, setActiveQueueKey] = useState<DeskQueueGroup['key']>('replies');
  const [channelFilter, setChannelFilter] = useState<'All' | 'WhatsApp' | 'Email'>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string>('r1');
  const [replyChannel, setReplyChannel] = useState<'WhatsApp' | 'Email'>('WhatsApp');
  const [replyText, setReplyText] = useState('');

  const activeQueue = queues.find((q) => q.key === activeQueueKey) ?? queues[0];
  const visibleItems = useMemo(
    () =>
      activeQueue.items.filter((i) =>
        channelFilter === 'All' ? true : i.channel === channelFilter
      ),
    [activeQueue, channelFilter]
  );

  const activeLead =
    visibleItems.find((i) => i.id === selectedLeadId) ?? visibleItems[0] ?? null;

  const markAllRead = () => {
    setQueues((prev) =>
      prev.map((q) => ({
        ...q,
        items: q.items.map((item) => ({ ...item, unread: false })),
      }))
    );
    showToast('Marked all queue messages as read');
  };

  const handleSendReply = (textOverride?: string) => {
    const content = (textOverride ?? replyText).trim();
    if (!activeLead || !content) return;
    setQueues((prev) =>
      prev.map((q) =>
        q.key !== activeQueueKey
          ? q
          : {
              ...q,
              items: q.items.map((item) =>
                item.id !== activeLead.id
                  ? item
                  : {
                      ...item,
                      unread: false,
                      snippet: content,
                      time: 'Just now',
                      messages: [
                        ...item.messages.map((m) => ({ ...m, isNew: false })),
                        {
                          id: `msg-${Date.now()}`,
                          sender: 'you',
                          text: content,
                          time: 'Just now',
                        },
                      ],
                    }
              ),
            }
      )
    );
    if (!textOverride) setReplyText('');
    showToast(`${replyChannel} reply sent to ${activeLead.name}`);
  };

  const handleAction = (queueKey: DeskQueueGroup['key'], itemId: string, itemName: string, action: string) => {
    setQueues((prev) =>
      prev.map((q) => {
        if (q.key !== queueKey) return q;
        return {
          ...q,
          count: Math.max(0, q.count - 1),
          items: q.items.filter((i) => i.id !== itemId),
        };
      })
    );
    showToast(`${action}: ${itemName}`);
  };

  return (
    <div className="space-y-5">
      {/* Header matching PDF Page 3 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Sales Desk
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96] mt-0.5">
            Your priority queues, auto-populated. Work top to bottom without searching.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white inline-flex items-center gap-1.5 transition-colors"
        >
          <FiIcon name="check" size="xs" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* 5 Priority Queue Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {queues.map((q) => {
          const isActive = q.key === activeQueueKey;
          return (
            <button
              key={q.key}
              type="button"
              onClick={() => {
                setActiveQueueKey(q.key);
                if (q.items[0]) setSelectedLeadId(q.items[0].id);
              }}
              className={`text-left rounded-xl border px-4 py-3.5 transition-colors ${
                isActive
                  ? 'bg-[#fdf2f4] dark:bg-[#36101c] border-[#960d32] dark:border-[#ff8ea3]'
                  : 'bg-white dark:bg-[#240b13] border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#d4a5b0] dark:hover:border-[#78263d]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2b0a14] dark:text-white min-w-0">
                  <FiIcon
                    name={q.icon}
                    size="xs"
                    className={isActive ? 'text-[#960d32] dark:text-[#ff9fb0]' : 'text-[#6b524f] dark:text-[#b39a96]'}
                  />
                  <span className="truncate">{q.title}</span>
                </span>
                <span className="font-mono text-sm font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {q.count}
                </span>
              </div>
              <p className="text-[11px] text-[#6b524f] dark:text-[#b39a96] mt-1.5 truncate">
                {q.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Split-Pane Queue & Live Conversation Workspace (PDF Page 3) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* Left Queue Inbox List */}
        <section className="xl:col-span-7 bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#f0e5e2] dark:border-[#3d1722] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-display font-bold text-[#2b0a14] dark:text-white">
                {activeQueue.title}
              </span>
              <span className="text-[#8c716d] dark:text-[#b39a96]">
                {activeQueue.items.filter((i) => i.unread).length} unread · {activeQueue.items.length} shown
              </span>
            </div>

            <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg text-[11px] font-medium">
              {(['All', 'WhatsApp', 'Email'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannelFilter(ch)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    channelFilter === ch
                      ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6b524f] dark:text-[#b39a96]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#f5ecea] dark:divide-[#36131f]">
            {visibleItems.length === 0 ? (
              <div className="py-16 text-center text-xs text-[#17603c] dark:text-[#86efac] font-medium">
                Queue cleared for this filter
              </div>
            ) : (
              visibleItems.map((item, idx) => {
                const isSelected = activeLead?.id === item.id;
                const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedLeadId(item.id);
                      setReplyChannel(item.channel);
                    }}
                    className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#fdf2f4] dark:bg-[#36101c]'
                        : 'hover:bg-[#fbf5f3]/70 dark:hover:bg-[#2c0d17]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${tone.bg} ${tone.text}`}
                      >
                        {getInitials(item.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                            {item.name}
                          </span>
                          {item.unread && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#960d32] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#6b524f] dark:text-[#b39a96] truncate mt-0.5">
                          {item.snippet}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right leading-tight">
                        <div className="font-mono text-[10.5px] text-[#6b524f] dark:text-[#d9c4c0] tabular-nums">
                          {item.time}
                        </div>
                        <div className="text-[10.5px] text-[#8c716d] dark:text-[#9c8480] mt-0.5">
                          {item.channel}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap ${
                          item.intent === 'high'
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : 'bg-[#f5ecea] dark:bg-[#1b070d] text-[#6b524f] dark:text-[#b39a96]'
                        }`}
                      >
                        {item.score} · {item.intent}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="px-4 py-3.5 border-t border-[#f0e5e2] dark:border-[#3d1722] bg-[#fbf5f3]/70 dark:bg-[#1a070c] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-bold text-[#2b0a14] dark:text-white">
                {activeQueue.title} cleared? Keep the momentum.
              </div>
              <div className="text-[11px] text-[#8c716d] dark:text-[#b39a96]">
                Up next: Needs Attention · 200 leads
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveQueueKey('attention')}
              className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Open queue →
            </button>
          </div>
        </section>

        {/* Right Live Conversation & Reply Pane */}
        <aside className="xl:col-span-5 bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] flex flex-col overflow-hidden">
          {activeLead ? (
            <>
              <div className="px-4 py-3.5 border-b border-[#f0e5e2] dark:border-[#3d1722] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#fef2db] dark:bg-[#422e0c] text-[#b45309] dark:text-[#fcd34d] flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitials(activeLead.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                        {activeLead.name}
                      </h2>
                      <span
                        className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded tabular-nums shrink-0 ${
                          activeLead.intent === 'high'
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                            : 'bg-[#f5ecea] dark:bg-[#1b070d] text-[#6b524f] dark:text-[#b39a96]'
                        }`}
                      >
                        {activeLead.score} · {activeLead.intent}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8c716d] dark:text-[#b39a96] truncate">
                      Next: {activeLead.nextAction}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Call ${activeLead.name}`}
                    onClick={() => showToast(`Calling ${activeLead.name}`)}
                    className="w-8 h-8 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] text-[#6b524f] dark:text-[#d9c4c0] hover:border-[#960d32] flex items-center justify-center"
                  >
                    <FiIcon name="phone-flip" size="xs" />
                  </button>
                  <button
                    type="button"
                    aria-label="Inspect lead metrics"
                    onClick={() =>
                      openCardDetail({
                        title: activeLead.name,
                        subtitle: `Sales Desk · ${activeQueue.title}`,
                        badge: `${activeLead.score} · ${activeLead.intent}`,
                        badgeTone: activeLead.intent === 'high' ? 'green' : 'neutral',
                        icon: 'comment',
                        metricValue: activeLead.score,
                        metricCaption: 'Lead intent score (out of 100)',
                        fields: [
                          { label: 'Channel', value: activeLead.channel, tone: 'default' },
                          { label: 'Intent Score', value: activeLead.score, tone: 'green' },
                          { label: 'Remaining Score', value: Math.max(0, 100 - activeLead.score), tone: 'mono' },
                          { label: 'Next Action', value: activeLead.nextAction, tone: 'brand' },
                        ],
                        chartData: [
                          { name: 'Intent Signal', value: activeLead.score, color: '#10b981' },
                          { name: 'Headroom', value: Math.max(0, 100 - activeLead.score), color: '#d9c4c0' },
                        ],
                      })
                    }
                    className="w-8 h-8 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] text-[#6b524f] dark:text-[#d9c4c0] hover:border-[#960d32] flex items-center justify-center"
                  >
                    <FiIcon name="info" size="xs" />
                  </button>
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#fcf9f8] dark:bg-[#19060c] min-h-[240px]">
                <div className="text-center text-[10.5px] font-mono text-[#8c716d] dark:text-[#9c8480]">
                  TODAY
                </div>
                {activeLead.messages.map((msg) => (
                  <div key={msg.id} className="space-y-2">
                    {msg.isNew && (
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                        <span className="flex-1 h-px bg-[#f5c2cd] dark:bg-[#5c1c2e]" />
                        <span>New message</span>
                        <span className="flex-1 h-px bg-[#f5c2cd] dark:bg-[#5c1c2e]" />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'you'
                          ? 'ml-auto bg-[#960d32] text-white rounded-br-sm'
                          : 'bg-white dark:bg-[#2a0d17] border border-[#ebdcd9] dark:border-[#471c28] text-[#2b0a14] dark:text-[#f0e4e2] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <div
                      className={`text-[10px] font-mono text-[#8c716d] dark:text-[#9c8480] ${
                        msg.sender === 'you' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {msg.time}
                      {msg.sender === 'you' ? ' · You' : ''}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Replies + Composer */}
              <div className="px-4 py-3.5 border-t border-[#f0e5e2] dark:border-[#3d1722] space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {['Send meeting link', 'Confirm 11 am', 'Suggest another time'].map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => handleSendReply(qr)}
                      className="px-2.5 py-1 rounded-full border border-[#f5c2cd] dark:border-[#5c1c2e] bg-[#fdf2f4] dark:bg-[#36101c] text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:bg-[#960d32] hover:text-white transition-colors"
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-[#8c716d] dark:text-[#b39a96]">Reply via</span>
                  <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-0.5 rounded-lg">
                    {(['WhatsApp', 'Email'] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setReplyChannel(ch)}
                        className={`px-2.5 py-0.5 rounded-md font-semibold transition-colors ${
                          replyChannel === ch
                            ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                            : 'text-[#6b524f] dark:text-[#b39a96]'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${activeLead.name} on ${replyChannel}...`}
                  className="w-full p-2.5 rounded-xl bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#471c28] text-xs text-[#2b0a14] dark:text-white placeholder:text-[#8c716d] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 resize-none"
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => showToast('Templates opened')}
                      className="h-8 px-2.5 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] text-[11px] font-medium text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]"
                    >
                      Templates
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendReply()}
                    disabled={!replyText.trim()}
                    className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
                  >
                    Send reply →
                  </button>
                </div>

                <div className="pt-2.5 border-t border-[#f0e5e2] dark:border-[#3d1722] flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#8c716d] dark:text-[#b39a96] mr-1">Then</span>
                  {['Snooze 2d', 'To nurture', 'Won', 'Lost'].map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => handleAction(activeQueueKey, activeLead.id, activeLead.name, act)}
                      className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                        act === 'Won'
                          ? 'border-[#1f7a4d]/30 bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac]'
                          : act === 'Lost'
                          ? 'border-[#eb93a6] dark:border-[#7a2323] bg-[#fde8e6] dark:bg-[#331012] text-[#b42318] dark:text-[#fca5a5]'
                          : 'border-[#ebdcd9] dark:border-[#471c28] bg-white dark:bg-[#1b070d] text-[#2b0a14] dark:text-white hover:border-[#960d32]'
                      }`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-10 text-xs text-[#8c716d]">
              Select a conversation to view and reply.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}


export function SalesListsPage() {
  const { showToast } = useAdmin();
  const [lists, setLists] = useState<Array<{ id: string; name: string; contacts: number; created: string }>>([]);
  const [creating, setCreating] = useState(false);
  const [listName, setListName] = useState('');
  const [audience, setAudience] = useState('Leads & Prospects');
  const [initialContacts, setInitialContacts] = useState('');
  const [listDesc, setListDesc] = useState('');
  const listsPagination = usePagination(lists, 5);

  const resetListForm = () => {
    setListName('');
    setAudience('Leads & Prospects');
    setInitialContacts('');
    setListDesc('');
  };

  const createList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listName.trim()) return;
    const count = Number(initialContacts);
    setLists((prev) => [
      {
        id: `lst-${Date.now()}`,
        name: listName.trim(),
        contacts: count > 0 ? count : 0,
        created: '19 Dec 2026',
      },
      ...prev,
    ]);
    showToast(`Created contact list "${listName.trim()}"`);
    resetListForm();
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Lists
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Cold contact pools. Import bulk data, cold-email, then promote responders to the pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <FiIcon name="plus" size="xs" />
          <span>New list</span>
        </button>
      </div>

      <FormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSubmit={createList}
        title="New Contact List"
        subtitle="Group contacts together so you can import CSVs or send outreach."
        icon="list-check"
        submitLabel="Create List"
      >
        <div>
          <label className={formLabelClass}>List Name *</label>
          <input
            type="text"
            required
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="e.g. Pune Career Coaches Q4"
            className={formInputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={formLabelClass}>Group Type</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className={formInputClass}
            >
              <option>Leads &amp; Prospects</option>
              <option>Existing Hosts</option>
              <option>Clinics &amp; Coaches</option>
              <option>Custom CSV Import</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Expected Contacts</label>
            <input
              type="number"
              min={0}
              value={initialContacts}
              onChange={(e) => setInitialContacts(e.target.value)}
              placeholder="0"
              className={`${formInputClass} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={formLabelClass}>Description (Optional)</label>
          <textarea
            rows={3}
            value={listDesc}
            onChange={(e) => setListDesc(e.target.value)}
            placeholder="Who belongs in this list and what campaign is it for?"
            className={formTextareaClass}
          />
        </div>
      </FormModal>

      {lists.length === 0 ? (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-4 text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
            <FiIcon name="folder" size="lg" />
          </div>
          <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">No lists yet</div>
          <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
            Create a contact list above and import a CSV to launch outbound email campaigns.
          </p>
        </section>
      ) : (
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">List Name</th>
                <th className="px-5 py-2.5 text-right">Contacts</th>
                <th className="px-5 py-2.5">Created</th>
                <th className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              {listsPagination.pageItems.map((l) => (
                <tr key={l.id}>
                  <td className="px-5 py-3 font-semibold text-[#2b0a14] dark:text-white">{l.name}</td>
                  <td className="px-5 py-3 font-mono text-right">{l.contacts}</td>
                  <td className="px-5 py-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{l.created}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => showToast(`Import CSV into ${l.name}`)}
                      className="text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline"
                    >
                      Import CSV
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <PaginationBar
            page={listsPagination.page}
            pageSize={listsPagination.pageSize}
            totalItems={listsPagination.totalItems}
            totalPages={listsPagination.totalPages}
            onPageChange={listsPagination.setPage}
            onPageSizeChange={listsPagination.setPageSize}
            itemLabel="lists"
          />
        </section>
      )}
    </div>
  );
}

export function ColdCallingPage({ section }: { section: string }) {
  const { showToast } = useAdmin();
  const [search, setSearch] = useState('');

  const titles: Record<string, string> = {
    overview: 'Cold Calling Overview',
    today: "Today's Calls",
    'follow-ups': 'Cold Calling · Follow-ups',
    history: 'Call History',
    lists: 'Calling Lists',
    reports: 'Calling Reports',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            {titles[section] ?? 'Cold Calling'}
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Outbound dialer workspace and disposition logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => showToast('Upload CSV calling list ready')}
          className="h-9 px-4 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <FiIcon name="upload" size="xs" />
          <span>Upload CSV</span>
        </button>
      </div>

      {/* 4 Dialer KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <KpiStatCard
          label="Calls Today"
          value={0}
          icon="phone-call"
          tone="blue"
          trend="Target 25"
          trendDirection="neutral"
          trendLabel="per day"
          sparkline="flat"
        />
        <KpiStatCard
          label="Connected"
          value={0}
          icon="phone-flip"
          tone="green"
          trend="0%"
          trendDirection="neutral"
          trendLabel="pickup rate"
          sparkline="steady"
        />
        <KpiStatCard
          label="Callbacks Due"
          value={0}
          icon="calendar-clock"
          tone="amber"
          trend="Clear"
          trendDirection="up"
          trendLabel="no pending callbacks"
          sparkline="flat"
        />
        <KpiStatCard
          label="Active Lists"
          value={0}
          icon="list-check"
          tone="brand"
          trend="Ready"
          trendDirection="neutral"
          trendLabel="upload CSV to populate"
          sparkline="wave"
        />
      </div>

      <div className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52">
          <FiIcon name="search" size="xs" className="text-[#8c716d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search phone, name, or email..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white"
          />
        </div>
        <select className="h-9 px-3 rounded-lg bg-[#fbf5f3] dark:bg-[#1b070d] border border-[#ebdcd9] dark:border-[#4d202b] text-xs text-[#2b0a14] dark:text-white">
          <option>Choose a list...</option>
        </select>
      </div>

      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-4 text-center space-y-2">
        <div className="mx-auto w-10 h-10 rounded-full bg-[#ffe4ea] dark:bg-[#5c0820] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center">
          <FiIcon name="phone-call" size="lg" />
        </div>
        <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">
          No active calling list loaded
        </div>
        <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
          Upload a contact list to start calling and saving call outcomes.
        </p>
      </section>
    </div>
  );
}

export function SalesReportsPage() {
  const { openCardDetail } = useAdmin();
  const [windowRange, setWindowRange] = useState<'7d' | '30d' | 'All'>('All');

  const funnelRows = [
    { label: 'New', count: 11007, pct: 100 },
    { label: 'Contacted', count: 0, pct: 0 },
    { label: 'Responded', count: 0, pct: 0 },
    { label: 'Qualified', count: 1, pct: 1.5 },
    { label: 'Demo', count: 0, pct: 0 },
    { label: 'Subscribed', count: 0, pct: 0 },
    { label: 'Onboarded', count: 0, pct: 0 },
    { label: 'Won', count: 0, pct: 0 },
    { label: 'Customer', count: 0, pct: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2b0a14] dark:text-white text-balance">
            Sales Reports
          </h1>
          <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] mt-0.5">
            Where leads, customers, and subscription revenue originate.
          </p>
        </div>

        <div className="inline-flex bg-[#f5ecea] dark:bg-[#1b070d] p-1 rounded-lg text-xs font-medium">
          {(['7d', '30d', 'All'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setWindowRange(r)}
              className={`px-3 py-1 rounded-md transition-colors ${
                windowRange === r
                  ? 'bg-white dark:bg-[#3d0516] text-[#2b0a14] dark:text-white shadow-2xs'
                  : 'text-[#6b524f] dark:text-[#b39a96]'
              }`}
            >
              {r === 'All' ? 'All time' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total leads',
            value: windowRange === '7d' ? '13' : '11,008',
            icon: 'users',
            badge: windowRange === 'All' ? 'All time' : windowRange,
            description: 'Total CRM leads captured across all acquisition sources in the selected reporting window.',
            fields: [
              { label: 'Lead Count', value: windowRange === '7d' ? '13' : '11,008', tone: 'mono' as const },
              { label: 'Window', value: windowRange === 'All' ? 'All time' : windowRange, tone: 'default' as const },
              { label: 'New Stage', value: '11,007', tone: 'mono' as const },
              { label: 'Qualified Stage', value: '1', tone: 'brand' as const },
            ],
            bullets: funnelRows.slice(0, 4).map((r) => `${r.label}: ${r.count.toLocaleString()} leads (${r.pct}%)`),
          },
          {
            label: 'Paying customers',
            value: '0',
            sub: 'status = Won only',
            icon: 'user-check',
            badge: 'Won Only',
            description: 'Leads converted into paying customers with an explicit Won status recorded in the CRM.',
            fields: [
              { label: 'Paying Customers', value: 0, tone: 'mono' as const },
              { label: 'Qualification Filter', value: 'status = Won', tone: 'default' as const },
              { label: 'Demo Stage', value: 0, tone: 'mono' as const },
              { label: 'Subscribed Stage', value: 0, tone: 'mono' as const },
            ],
            bullets: [
              'Only leads marked Won count toward Paying customers.',
              '1 lead is currently Qualified and progressing toward Demo.',
            ],
          },
          {
            label: 'Conversion',
            value: '0.0%',
            sub: 'paying ÷ total',
            icon: 'chart-line-up',
            badge: 'Funnel Rate',
            description: 'End-to-end conversion ratio calculated by dividing paying customers by total captured leads.',
            fields: [
              { label: 'Conversion Rate', value: '0.0%', tone: 'mono' as const },
              { label: 'Formula', value: 'paying ÷ total', tone: 'default' as const },
              { label: 'Stages Tracked', value: funnelRows.length, tone: 'mono' as const },
              { label: 'Window', value: windowRange === 'All' ? 'All time' : windowRange, tone: 'default' as const },
            ],
            bullets: funnelRows.slice(4).map((r) => `${r.label}: ${r.count.toLocaleString()} (${r.pct}%)`),
          },
          {
            label: 'Revenue',
            value: '₹0',
            icon: 'indian-rupee-sign',
            badge: 'From Sales Leads',
            description: 'Total money earned from sales leads who became paying customers.',
            fields: [
              { label: 'Sales Revenue', value: '₹0', tone: 'mono' as const },
              { label: 'Won Deals', value: 0, tone: 'mono' as const },
              { label: 'Avg Deal Value', value: '₹0', tone: 'mono' as const },
              { label: 'Window', value: windowRange === 'All' ? 'All time' : windowRange, tone: 'default' as const },
            ],
            bullets: [
              'Revenue reflects only closed-won CRM deals in the selected window.',
              'Move qualified leads through Demo → Subscribed → Won to attribute revenue.',
            ],
          },
        ].map((k, idx) => {
          const tones = ['blue', 'green', 'brand', 'amber'] as const;
          const curves = ['up', 'flat', 'wave', 'steady'] as const;
          const open = () =>
            openCardDetail({
              title: k.label,
              subtitle: `Sales Reports · ${windowRange === 'All' ? 'All time' : windowRange}`,
              badge: k.badge,
              badgeTone: 'brand',
              icon: k.icon,
              metricValue: k.value,
              metricCaption: k.sub,
              description: k.description,
              fields: k.fields,
              bullets: k.bullets,
              actionLabel: 'Open Revenue Dashboard',
              actionPath: '/revenue',
            });
          return (
            <KpiStatCard
              key={k.label}
              label={k.label}
              value={k.value}
              icon={k.icon}
              tone={tones[idx % tones.length]}
              trend={k.badge}
              trendDirection={idx === 0 ? 'up' : 'neutral'}
              trendLabel={k.sub ?? `window: ${windowRange === 'All' ? 'all time' : windowRange}`}
              sparkline={curves[idx % curves.length]}
              onClick={open}
            />
          );
        })}
      </div>

      {/* Lead Acquisition & Reply Trend */}
      <AnalyticsExplorerChart
        title="Lead Acquisition & Engagement Trend"
        subtitle="Compare new leads, replies, and qualified opportunities by date and time"
        series={SALES_REPORTS_SERIES}
        defaultActiveKeys={['leads', 'replies', 'qualified']}
        defaultRange="30d"
        annotations={[
          { index: 4, label: 'Cold-call blitz', note: 'Outbound SDR sprint lifted lead reply volume.' },
        ]}
      />

      {/* Funnel */}
      <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white inline-flex items-center gap-2">
            <FiIcon name="chart-histogram" size="sm" className="text-[#960d32] dark:text-[#ff9fb0]" />
            <span>Conversion Funnel</span>
          </h2>
          <span className="text-[11px] font-mono text-[#8c716d] tabular-nums">
            9 stages tracked
          </span>
        </div>
        <HorizontalBarChart
          data={funnelRows.map((r, idx) => ({
            name: r.label,
            value: r.count,
            color: idx === 0 ? '#960d32' : '#e0506f',
          }))}
          series={[{ dataKey: 'value', name: 'Leads', color: '#960d32' }]}
          height={290}
          barSize={18}
          yAxisWidth={96}
          tickFormatter={(v) => Number(v).toLocaleString()}
          valueFormatter={(v) => `${Number(v).toLocaleString()} leads`}
        />
      </section>

      {/* By source & UTM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#4d202b]">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              By source
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Source</th>
                <th className="px-5 py-2.5 text-right">Leads</th>
                <th className="px-5 py-2.5 text-right">Paying</th>
                <th className="px-5 py-2.5 text-right">Conv.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              <tr>
                <td className="px-5 py-3 font-mono">competitor-leads</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">10,995</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0.0%</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono">host_signup</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">13</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0.0%</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#ebdcd9] dark:border-[#4d202b]">
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white">
              By UTM source
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#fbf5f3] dark:bg-[#1b070d] text-[11px] font-semibold text-[#6b524f] dark:text-[#b39a96] border-b border-[#ebdcd9] dark:border-[#4d202b]">
              <tr>
                <th className="px-5 py-2.5">Source</th>
                <th className="px-5 py-2.5 text-right">Leads</th>
                <th className="px-5 py-2.5 text-right">Paying</th>
                <th className="px-5 py-2.5 text-right">Conv.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
              <tr>
                <td className="px-5 py-3 font-mono">chatgpt.com</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">2</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0</td>
                <td className="px-5 py-3 font-mono text-right tabular-nums">0.0%</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
