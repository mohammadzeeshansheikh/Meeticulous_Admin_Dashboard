import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
      id: 'p-6',
      name: 'Dr. Manjari Dakshindas',
      source: 'Website',
      owner: 'Ananya',
      age: '1d ago',
      stage: 'Contacted',
      avatarBg: AVATAR_TONES[0].bg,
      avatarText: AVATAR_TONES[0].text,
      activities: [
        { id: 'a-6b', title: 'Intro call completed', time: '1d ago', color: '#f59e0b' },
        { id: 'a-6a', title: 'Lead added to New', time: '4d ago', color: '#3b82f6' },
      ],
    },
    {
      id: 'p-7',
      name: 'Rohan Kulkarni',
      source: 'Referral',
      owner: 'Zeeshan',
      age: '2d ago',
      stage: 'Contacted',
      avatarBg: AVATAR_TONES[1].bg,
      avatarText: AVATAR_TONES[1].text,
      activities: [
        { id: 'a-7b', title: 'WhatsApp brochure sent', time: '2d ago', color: '#f59e0b' },
      ],
    },
    {
      id: 'p-8',
      name: 'Neha Verma',
      source: 'Webinar',
      owner: 'Ananya',
      age: '1d ago',
      stage: 'Demo',
      avatarBg: AVATAR_TONES[3].bg,
      avatarText: AVATAR_TONES[3].text,
      activities: [
        { id: 'a-8b', title: 'Demo booked for Friday 11 AM', time: '1d ago', color: '#7c3aed' },
      ],
    },
    {
      id: 'p-9',
      name: 'Kabir Mehta',
      source: 'Instagram',
      owner: 'Zeeshan',
      age: '4h ago',
      stage: 'Subscribed',
      avatarBg: AVATAR_TONES[2].bg,
      avatarText: AVATAR_TONES[2].text,
      activities: [
        { id: 'a-9b', title: 'Activated Meeticulous PRO plan', time: '4h ago', color: '#960d32' },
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
            const displayCount =
              stageName === 'New' && ownerFilter === 'Anyone' && sourceFilter === 'All'
                ? 11003 + colCards.length
                : colCards.length;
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
                              className="pt-2.5 border-t border-[#f3e8e5] dark:border-[#3d1722] space-y-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  title={`Call ${c.name}`}
                                  aria-label={`Call ${c.name}`}
                                  onClick={() => showToast(`Calling ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#960d32] hover:border-[#960d32]/50 hover:bg-[#fdf2f4] dark:hover:bg-[#36101c] flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="phone-flip" size="xs" />
                                </button>
                                <button
                                  type="button"
                                  title={`Email ${c.name}`}
                                  aria-label={`Email ${c.name}`}
                                  onClick={() => showToast(`Emailing ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#960d32] hover:border-[#960d32]/50 hover:bg-[#fdf2f4] dark:hover:bg-[#36101c] flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="envelope" size="xs" />
                                </button>
                                <button
                                  type="button"
                                  title={`WhatsApp ${c.name}`}
                                  aria-label={`WhatsApp ${c.name}`}
                                  onClick={() => showToast(`WhatsApp sent to ${c.name}`)}
                                  className="w-7 h-7 rounded-lg border border-[#ebdcd9] dark:border-[#471c28] bg-[#fbf5f3] dark:bg-[#1f0810] text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#17603c] hover:border-[#1f7a4d]/50 hover:bg-[#e3f4ea]/60 dark:hover:bg-[#173624]/60 flex items-center justify-center transition-colors"
                                >
                                  <FiIcon name="comment" size="xs" />
                                </button>
                              </div>

                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => advanceCard(c.id)}
                                  className="w-full h-8 px-3 rounded-lg bg-[#fdf2f4] dark:bg-[#36101c] border border-[#f0cbd4] dark:border-[#5c1c2e] hover:bg-[#960d32] hover:border-[#960d32] dark:hover:bg-[#960d32] text-[#960d32] dark:text-[#ffb4c4] hover:text-white dark:hover:text-white text-[11px] font-semibold flex items-center justify-between gap-2 transition-colors whitespace-nowrap"
                                >
                                  <span className="truncate">Move to {nextStage}</span>
                                  <span aria-hidden="true" className="shrink-0">→</span>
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
  const [items, setItems] = useState<Array<{ id: string; lead: string; note: string; due: string; bucket?: 'Due Today' | 'Overdue' | 'Completed' }>>([
    { id: 'fu-1', lead: 'Aarav Kulkarni', note: 'Confirm 1:1 onboarding demo slot', due: 'Today · 11:30 · Call (High)', bucket: 'Due Today' },
    { id: 'fu-2', lead: 'Neha Verma', note: 'Send Razorpay KYC verification checklist', due: 'Today · 14:00 · WhatsApp (Normal)', bucket: 'Due Today' },
    { id: 'fu-3', lead: 'Rohan Deshmukh', note: 'Follow up on Pro annual pricing quote', due: 'Today · 16:00 · Email (High)', bucket: 'Due Today' },
    { id: 'fu-4', lead: 'Priya Nair', note: 'Share course builder walkthrough video', due: 'Today · 17:15 · WhatsApp (Normal)', bucket: 'Due Today' },
    { id: 'fu-5', lead: 'Vikram Patel', note: 'Schedule founder discovery call', due: 'Today · 18:30 · Demo (Low)', bucket: 'Due Today' },
    { id: 'fu-6', lead: 'Meera Kapoor', note: 'Second touch after email open', due: 'Yesterday · 15:00 · Call (High)', bucket: 'Overdue' },
    { id: 'fu-7', lead: 'Siddharth Rao', note: 'Re-send custom handle reservation link', due: '2 days ago · Email (Normal)', bucket: 'Overdue' },
    { id: 'fu-8', lead: 'Ananya Joshi', note: 'Confirm portfolio review pricing tier', due: '2 days ago · WhatsApp (High)', bucket: 'Overdue' },
    { id: 'fu-9', lead: 'Kabir Mehta', note: 'Check calendar sync troubleshooting', due: '3 days ago · Call (Normal)', bucket: 'Overdue' },
    { id: 'fu-10', lead: 'Devika Sharma', note: 'Follow up on agency referral partnership', due: '4 days ago · Email (Low)', bucket: 'Overdue' },
    { id: 'fu-11', lead: 'Diksha Karpe', note: 'Verified PAN & payout bank account', due: 'Completed · 19 Dec', bucket: 'Completed' },
    { id: 'fu-12', lead: 'Shruti Hinge', note: 'Published first 3 mentorship services', due: 'Completed · 18 Dec', bucket: 'Completed' },
    { id: 'fu-13', lead: 'Ishaan Gupta', note: 'Upgraded account to Meeticulous PRO', due: 'Completed · 17 Dec', bucket: 'Completed' },
    { id: 'fu-14', lead: 'Tanvi Bansal', note: 'Resolved Google Meet link permission issue', due: 'Completed · 16 Dec', bucket: 'Completed' },
    { id: 'fu-15', lead: 'Karan Malhotra', note: 'Imported existing 40-client contact CSV', due: 'Completed · 15 Dec', bucket: 'Completed' },
  ]);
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
          value={items.filter((i) => (i.bucket ?? 'Due Today') === 'Due Today').length}
          icon="calendar-clock"
          tone="green"
          trend="On schedule"
          trendDirection="up"
          trendLabel="inbox zero target"
          sparkline="steady"
        />
        <KpiStatCard
          label="Overdue Personal"
          value={items.filter((i) => i.bucket === 'Overdue').length}
          icon="triangle-warning"
          tone="brand"
          trend={`${items.filter((i) => i.bucket === 'Overdue').length} overdue`}
          trendDirection={items.some((i) => i.bucket === 'Overdue') ? 'down' : 'up'}
          trendLabel={items.some((i) => i.bucket === 'Overdue') ? 'needs follow-up' : 'all SLA checks green'}
          sparkline="flat"
        />
        <KpiStatCard
          label="Completed (7d)"
          value={items.filter((i) => i.bucket === 'Completed').length}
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

      {(() => {
        const visible = items.filter((it) => (it.bucket ?? 'Due Today') === tab);
        if (visible.length === 0) {
          return (
            <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] py-16 px-4 text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] flex items-center justify-center">
                <FiIcon name="calendar-clock" size="lg" />
              </div>
              <div className="text-sm font-semibold text-[#2b0a14] dark:text-white">All clear</div>
              <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
                No follow-ups pending in {tab}.
              </p>
            </section>
          );
        }
        return (
          <section className="bg-white dark:bg-[#240b13] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] divide-y divide-[#f5ecea] dark:divide-[#3a121f]">
            {visible.map((it) => (
              <div key={it.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#2b0a14] dark:text-white">{it.lead}</div>
                  <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96]">
                    {it.note} · {it.due}
                  </div>
                </div>
                {tab !== 'Completed' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setItems((prev) =>
                        prev.map((x) => (x.id === it.id ? { ...x, bucket: 'Completed' } : x))
                      );
                      showToast(`Completed follow-up for ${it.lead}`);
                    }}
                    className="h-7 px-3 rounded-md bg-[#17603c] text-white text-[11px] font-semibold"
                  >
                    Done
                  </button>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] text-[10.5px] font-semibold">
                    Done
                  </span>
                )}
              </div>
            ))}
          </section>
        );
      })()}
    </div>
  );
}

interface DeskNote {
  id: string;
  text: string;
  time: string;
}

interface DeskActivity {
  id: string;
  label: string;
  time: string;
}

interface DeskLeadItem {
  id: string;
  name: string;
  company: string;
  phone: string;
  source: string;
  city: string;
  stage: 'New' | 'Contacted' | 'Qualified' | 'Demo' | 'Subscribed';
  score: number;
  intent: 'high' | 'low';
  statusLabel: string;
  nextAction: string;
  nextScheduled: string | null;
  revenue: number;
  dealValue: number | null;
  tags: string[];
  notes: DeskNote[];
  activities: DeskActivity[];
  createdAt: string;
  updatedAt: string;
}

interface DeskQueueGroup {
  key: 'attention' | 'replies' | 'followups' | 'intent' | 'activation';
  title: string;
  count: number;
  subtitle: string;
  icon: string;
  items: DeskLeadItem[];
}

const DESK_STAGES: DeskLeadItem['stage'][] = ['New', 'Contacted', 'Qualified', 'Demo', 'Subscribed'];

const INITIAL_DESK_QUEUES: DeskQueueGroup[] = [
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
        company: 'Dr MANJARI DAKSHINDAS DENTAL CARE CENTRE · Dental clinic',
        phone: '919699268101',
        source: 'competitor-leads',
        city: 'Dharampeth',
        stage: 'New',
        score: 3,
        intent: 'low',
        statusLabel: 'Follow-up overdue',
        nextAction: 'Enroll: New Lead nurture',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['grade-A'],
        notes: [],
        activities: [],
        createdAt: '4 Nov 2026, 5:24 pm',
        updatedAt: '4 Nov',
      },
      {
        id: 'd2',
        name: 'Dr. Ekta Dental Care, Dharampeth',
        company: 'Dr. Ekta Dental Care · Orthodontics & Implants',
        phone: '919822314450',
        source: 'competitor-leads',
        city: 'Dharampeth',
        stage: 'New',
        score: 13,
        intent: 'low',
        statusLabel: 'Follow-up overdue',
        nextAction: 'Enroll: New Lead nurture',
        nextScheduled: null,
        revenue: 0,
        dealValue: 18000,
        tags: ['grade-A', 'dental'],
        notes: [{ id: 'n-d2-1', text: 'Reception asked to share booking workflow brochure on WhatsApp.', time: '12 Dec · 4:10 pm' }],
        activities: [{ id: 'a-d2-1', label: 'Intro brochure emailed', time: '12 Dec' }],
        createdAt: '2 Nov 2026, 11:15 am',
        updatedAt: '12 Dec',
      },
      {
        id: 'd3',
        name: 'Shaswat Dental Clinic',
        company: 'Shaswat Dental Clinic · Multi-specialty care',
        phone: '919765008214',
        source: 'competitor-leads',
        city: 'Sitabuldi',
        stage: 'Contacted',
        score: 21,
        intent: 'low',
        statusLabel: 'Follow-up overdue',
        nextAction: 'Enroll: New Lead nurture',
        nextScheduled: 'Tomorrow · 11:00 am · Call',
        revenue: 0,
        dealValue: 24000,
        tags: ['grade-B'],
        notes: [],
        activities: [{ id: 'a-d3-1', label: 'First call attempt — busy', time: '14 Dec' }],
        createdAt: '6 Nov 2026, 3:40 pm',
        updatedAt: '14 Dec',
      },
      {
        id: 'd4',
        name: "Dr Arya's Dental Clinic",
        company: "Dr Arya's Dental Clinic · Cosmetic dentistry",
        phone: '919890441239',
        source: 'website-form',
        city: 'Ramdaspeth',
        stage: 'Contacted',
        score: 28,
        intent: 'low',
        statusLabel: 'Follow-up overdue',
        nextAction: 'Schedule product walkthrough',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['inbound'],
        notes: [],
        activities: [],
        createdAt: '9 Nov 2026, 1:20 pm',
        updatedAt: '16 Dec',
      },
      {
        id: 'd5',
        name: "Dr. Sallee's Clinic",
        company: "Dr. Sallee's Clinic · Family & Aesthetic Dentistry",
        phone: '919422119087',
        source: 'referral',
        city: 'Civil Lines',
        stage: 'Qualified',
        score: 37,
        intent: 'low',
        statusLabel: 'Follow-up overdue',
        nextAction: 'Follow up on annual pricing',
        nextScheduled: null,
        revenue: 0,
        dealValue: 30000,
        tags: ['referral', 'grade-A'],
        notes: [{ id: 'n-d5-1', text: 'Interested in switching from manual WhatsApp scheduling next quarter.', time: '18 Dec · 2:05 pm' }],
        activities: [{ id: 'a-d5-1', label: 'Qualification call completed', time: '18 Dec' }],
        createdAt: '11 Nov 2026, 10:05 am',
        updatedAt: '18 Dec',
      },
    ],
  },
  {
    key: 'replies',
    title: 'Replies',
    count: 5,
    subtitle: '3 new · leads who wrote back',
    icon: 'comment',
    items: [
      {
        id: 'r1',
        name: 'Shubham Datarkar',
        company: 'Growth Consultant & Creator · Digital Marketing',
        phone: '919823415678',
        source: 'webinar',
        city: 'Nagpur',
        stage: 'Qualified',
        score: 82,
        intent: 'high',
        statusLabel: 'Requested meeting link',
        nextAction: 'Human contact · High intent',
        nextScheduled: 'Tuesday · 11:00 am · Demo',
        revenue: 12400,
        dealValue: 36000,
        tags: ['high-intent', 'webinar'],
        notes: [{ id: 'n-r1-1', text: 'Attended live webinar; ready to move 1:1 sessions onto Pro.', time: 'Today · 10:42 am' }],
        activities: [{ id: 'a-r1-1', label: 'Demo slot confirmed', time: 'Today' }],
        createdAt: '15 Nov 2026, 9:15 am',
        updatedAt: 'Today',
      },
      {
        id: 'r2',
        name: 'Aastha Nikhare',
        company: 'Software Engineer & Mentor · System Design',
        phone: '919860224910',
        source: 'website',
        city: 'Pune',
        stage: 'Contacted',
        score: 18,
        intent: 'low',
        statusLabel: 'Asked for pricing & sample report',
        nextAction: 'Send pricing overview',
        nextScheduled: null,
        revenue: 4200,
        dealValue: 18000,
        tags: ['mentor'],
        notes: [],
        activities: [],
        createdAt: '17 Nov 2026, 2:30 pm',
        updatedAt: 'Today',
      },
      {
        id: 'r3',
        name: 'Shruti Hinge',
        company: 'Interview Coach · Full-Stack Careers',
        phone: '919764198223',
        source: 'instagram',
        city: 'Nagpur',
        stage: 'New',
        score: 24,
        intent: 'low',
        statusLabel: 'Requested Monday callback',
        nextAction: 'Schedule Monday callback',
        nextScheduled: 'Monday · 10:30 am · Call',
        revenue: 0,
        dealValue: null,
        tags: ['instagram'],
        notes: [],
        activities: [],
        createdAt: '18 Nov 2026, 4:00 pm',
        updatedAt: 'Today',
      },
      {
        id: 'r4',
        name: 'Rohan Kulkarni',
        company: 'Career Strategist · Product Roles',
        phone: '919850112233',
        source: 'referral',
        city: 'Mumbai',
        stage: 'Demo',
        score: 64,
        intent: 'high',
        statusLabel: 'Asked about custom domain',
        nextAction: 'Walk through Pro white-label',
        nextScheduled: null,
        revenue: 8900,
        dealValue: 29999,
        tags: ['pro-lead'],
        notes: [],
        activities: [],
        createdAt: '20 Nov 2026, 6:10 pm',
        updatedAt: 'Yesterday',
      },
      {
        id: 'r5',
        name: 'Priya Nair',
        company: 'Course Creator · UI/UX Design',
        phone: '919922773344',
        source: 'webinar',
        city: 'Bengaluru',
        stage: 'Contacted',
        score: 49,
        intent: 'high',
        statusLabel: 'Interested in course checkout',
        nextAction: 'Share GST invoice sample',
        nextScheduled: null,
        revenue: 0,
        dealValue: 24000,
        tags: ['courses'],
        notes: [],
        activities: [],
        createdAt: '22 Nov 2026, 12:45 pm',
        updatedAt: 'Yesterday',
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
        id: 'f1',
        name: 'Neha Verma',
        company: 'Executive Coach · Leadership',
        phone: '919822909011',
        source: 'website',
        city: 'Hyderabad',
        stage: 'Demo',
        score: 58,
        intent: 'high',
        statusLabel: 'Scheduled check-in today',
        nextAction: 'Enroll: Pro Trial follow-up',
        nextScheduled: 'Today · 4:00 pm · Call',
        revenue: 0,
        dealValue: 22000,
        tags: ['trial'],
        notes: [],
        activities: [],
        createdAt: '1 Dec 2026, 11:00 am',
        updatedAt: 'Yesterday',
      },
      {
        id: 'f2',
        name: 'Kabir Mehta',
        company: 'Founder · Growth Labs Studio',
        phone: '919890123456',
        source: 'referral',
        city: 'Delhi',
        stage: 'Qualified',
        score: 62,
        intent: 'high',
        statusLabel: 'Proposal follow-up due',
        nextAction: 'Confirm annual billing option',
        nextScheduled: 'Today · 5:30 pm · WhatsApp',
        revenue: 5600,
        dealValue: 48000,
        tags: ['agency', 'grade-A'],
        notes: [],
        activities: [],
        createdAt: '3 Dec 2026, 1:10 pm',
        updatedAt: '2 days ago',
      },
      {
        id: 'f3',
        name: 'Ananya Joshi',
        company: 'Portfolio Mentor · Design Systems',
        phone: '919765332211',
        source: 'instagram',
        city: 'Pune',
        stage: 'Contacted',
        score: 31,
        intent: 'low',
        statusLabel: 'Follow-up due',
        nextAction: 'Share payout fee comparison',
        nextScheduled: null,
        revenue: 0,
        dealValue: 12000,
        tags: ['design'],
        notes: [],
        activities: [],
        createdAt: '6 Dec 2026, 3:25 pm',
        updatedAt: '3 days ago',
      },
      {
        id: 'f4',
        name: 'Vikram Patel',
        company: 'Startup Advisor · B2B SaaS',
        phone: '919823007766',
        source: 'linkedin',
        city: 'Ahmedabad',
        stage: 'New',
        score: 42,
        intent: 'low',
        statusLabel: 'Discovery call reminder',
        nextAction: 'Call to confirm slot',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['saas'],
        notes: [],
        activities: [],
        createdAt: '8 Dec 2026, 10:00 am',
        updatedAt: '3 days ago',
      },
      {
        id: 'f5',
        name: 'Devika Sharma',
        company: 'Wellness & Yoga Coach',
        phone: '919422885500',
        source: 'website',
        city: 'Jaipur',
        stage: 'Contacted',
        score: 26,
        intent: 'low',
        statusLabel: 'Follow-up due',
        nextAction: 'Send recurring membership guide',
        nextScheduled: null,
        revenue: 0,
        dealValue: 15000,
        tags: ['wellness'],
        notes: [],
        activities: [],
        createdAt: '10 Dec 2026, 9:40 am',
        updatedAt: '4 days ago',
      },
    ],
  },
  {
    key: 'intent',
    title: 'High Intent',
    count: 5,
    subtitle: 'Strong buying signals, unclaimed',
    icon: 'bolt',
    items: [
      {
        id: 'h1',
        name: 'Shubham Datarkar',
        company: 'Growth Consultant & Creator',
        phone: '919823415678',
        source: 'webinar',
        city: 'Nagpur',
        stage: 'Qualified',
        score: 82,
        intent: 'high',
        statusLabel: 'Visited pricing page 4x',
        nextAction: 'Human contact · High intent',
        nextScheduled: null,
        revenue: 12400,
        dealValue: 36000,
        tags: ['high-intent', 'grade-A'],
        notes: [],
        activities: [],
        createdAt: '15 Nov 2026, 9:15 am',
        updatedAt: 'Today',
      },
      {
        id: 'h2',
        name: 'Siddharth Rao',
        company: 'Engineering Manager · Mock Interviews',
        phone: '919845661122',
        source: 'website',
        city: 'Bengaluru',
        stage: 'Demo',
        score: 79,
        intent: 'high',
        statusLabel: 'Started Pro checkout flow',
        nextAction: 'Assist Razorpay setup',
        nextScheduled: null,
        revenue: 0,
        dealValue: 29999,
        tags: ['hot', 'checkout'],
        notes: [],
        activities: [],
        createdAt: '12 Dec 2026, 4:15 pm',
        updatedAt: 'Today',
      },
      {
        id: 'h3',
        name: 'Meera Kapoor',
        company: 'Legal Consultant · Startup Compliance',
        phone: '919820778899',
        source: 'referral',
        city: 'Mumbai',
        stage: 'Qualified',
        score: 76,
        intent: 'high',
        statusLabel: 'Requested GST & TDS walkthrough',
        nextAction: 'Send compliance deck',
        nextScheduled: null,
        revenue: 6400,
        dealValue: 40000,
        tags: ['grade-A', 'legal'],
        notes: [],
        activities: [],
        createdAt: '14 Dec 2026, 2:50 pm',
        updatedAt: 'Yesterday',
      },
      {
        id: 'h4',
        name: 'Ishaan Gupta',
        company: 'Data Science Mentor',
        phone: '919811443322',
        source: 'webinar',
        city: 'Gurugram',
        stage: 'Demo',
        score: 74,
        intent: 'high',
        statusLabel: 'Clicked WhatsApp CTA twice',
        nextAction: 'Offer 14-day Pro upgrade',
        nextScheduled: null,
        revenue: 2800,
        dealValue: 24000,
        tags: ['webinar', 'data'],
        notes: [],
        activities: [],
        createdAt: '16 Dec 2026, 11:30 am',
        updatedAt: 'Yesterday',
      },
      {
        id: 'h5',
        name: 'Tanvi Bansal',
        company: 'Brand Strategist · Freelance Coaches',
        phone: '919833556677',
        source: 'instagram',
        city: 'Pune',
        stage: 'Qualified',
        score: 71,
        intent: 'high',
        statusLabel: 'Created draft service + course',
        nextAction: 'Help publish first listing',
        nextScheduled: null,
        revenue: 0,
        dealValue: 18000,
        tags: ['creator'],
        notes: [],
        activities: [],
        createdAt: '17 Dec 2026, 5:05 pm',
        updatedAt: '2 days ago',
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
        id: 'ac1',
        name: 'Mohammad zeeshan sheikh',
        company: 'Tech Mentor · React & Node.js',
        phone: '919823998877',
        source: 'host_signup',
        city: 'Nagpur',
        stage: 'Contacted',
        score: 40,
        intent: 'low',
        statusLabel: 'Live — no booking yet',
        nextAction: 'Nudge first service listing',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['onboarding'],
        notes: [],
        activities: [],
        createdAt: '10 Dec 2026, 8:20 am',
        updatedAt: '1 day ago',
      },
      {
        id: 'ac2',
        name: 'Diksha Karpe',
        company: 'Content Writer & Strategist',
        phone: '919765448899',
        source: 'host_signup',
        city: 'Nagpur',
        stage: 'Qualified',
        score: 52,
        intent: 'low',
        statusLabel: 'KYC approved · Calendar missing',
        nextAction: 'Help connect Google Calendar',
        nextScheduled: null,
        revenue: 1200,
        dealValue: 12000,
        tags: ['kyc-done'],
        notes: [],
        activities: [],
        createdAt: '11 Dec 2026, 1:15 pm',
        updatedAt: '2 days ago',
      },
      {
        id: 'ac3',
        name: 'Sakshi Milmile',
        company: 'AI Automation Specialist',
        phone: '919860554433',
        source: 'host_signup',
        city: 'Nagpur',
        stage: 'New',
        score: 34,
        intent: 'low',
        statusLabel: 'Profile 60% complete',
        nextAction: 'Send quick-launch checklist',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['ai-host'],
        notes: [],
        activities: [],
        createdAt: '13 Dec 2026, 3:45 pm',
        updatedAt: '2 days ago',
      },
      {
        id: 'ac4',
        name: 'Karan Malhotra',
        company: 'Finance & Tax Advisor',
        phone: '919810996655',
        source: 'host_signup',
        city: 'Delhi',
        stage: 'Contacted',
        score: 46,
        intent: 'low',
        statusLabel: 'PAN uploaded · pending payout bank',
        nextAction: 'Assist bank verification',
        nextScheduled: null,
        revenue: 0,
        dealValue: 18000,
        tags: ['finance'],
        notes: [],
        activities: [],
        createdAt: '15 Dec 2026, 10:30 am',
        updatedAt: '3 days ago',
      },
      {
        id: 'ac5',
        name: 'Aditi Kulkarni',
        company: 'Product Design Coach',
        phone: '919890665544',
        source: 'host_signup',
        city: 'Pune',
        stage: 'New',
        score: 29,
        intent: 'low',
        statusLabel: 'Signed up · awaiting first service',
        nextAction: 'Schedule 10-min setup call',
        nextScheduled: null,
        revenue: 0,
        dealValue: null,
        tags: ['new-host'],
        notes: [],
        activities: [],
        createdAt: '16 Dec 2026, 6:00 pm',
        updatedAt: '4 days ago',
      },
    ],
  },
];

export function SalesDeskPage() {
  const navigate = useNavigate();
  const { showToast, openCardDetail } = useAdmin();
  const [queues, setQueues] = useState<DeskQueueGroup[]>(INITIAL_DESK_QUEUES);
  const [activeQueueKey, setActiveQueueKey] = useState<DeskQueueGroup['key']>('attention');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // Interactive states inside the Lead Detail Panel
  const [editingDealValue, setEditingDealValue] = useState(false);
  const [dealValueDraft, setDealValueDraft] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState('');
  const [addingTag, setAddingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [activityMenuOpen, setActivityMenuOpen] = useState(false);

  const activeQueue = queues.find((q) => q.key === activeQueueKey) ?? queues[0];
  const activeLead =
    selectedLeadId ? activeQueue.items.find((i) => i.id === selectedLeadId) ?? null : null;

  useBodyScrollLock(Boolean(activeLead));

  useEffect(() => {
    if (!activeLead) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedLeadId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLead]);

  const updateLead = (leadId: string, updater: (item: DeskLeadItem) => DeskLeadItem) => {
    setQueues((prev) =>
      prev.map((q) =>
        q.key !== activeQueueKey
          ? q
          : { ...q, items: q.items.map((item) => (item.id === leadId ? updater(item) : item)) }
      )
    );
  };

  const resetPanelForms = () => {
    setEditingDealValue(false);
    setScheduling(false);
    setAddingTag(false);
    setAddingNote(false);
    setActivityMenuOpen(false);
  };

  const selectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    resetPanelForms();
  };

  const handleAction = (
    queueKey: DeskQueueGroup['key'],
    itemId: string,
    itemName: string,
    action: string
  ) => {
    setQueues((prev) =>
      prev.map((q) => {
        if (q.key !== queueKey) return q;
        const remaining = q.items.filter((i) => i.id !== itemId);
        if (selectedLeadId === itemId) {
          setSelectedLeadId(null);
        }
        return {
          ...q,
          count: Math.max(0, q.count - 1),
          items: remaining,
        };
      })
    );
    showToast(`${action}: ${itemName}`);
  };

  const handleSaveDealValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead) return;
    const numeric = Number(dealValueDraft.replace(/[^0-9.]/g, ''));
    updateLead(activeLead.id, (item) => ({
      ...item,
      dealValue: Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : null,
      updatedAt: 'Just now',
    }));
    setEditingDealValue(false);
    setDealValueDraft('');
    showToast(`Deal value updated for ${activeLead.name}`);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !scheduleDraft.trim()) return;
    updateLead(activeLead.id, (item) => ({
      ...item,
      nextScheduled: scheduleDraft.trim(),
      updatedAt: 'Just now',
      activities: [
        { id: `act-${Date.now()}`, label: `Scheduled: ${scheduleDraft.trim()}`, time: 'Just now' },
        ...item.activities,
      ],
    }));
    setScheduling(false);
    setScheduleDraft('');
    showToast(`Next action scheduled for ${activeLead.name}`);
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !tagDraft.trim()) return;
    const cleaned = tagDraft.trim();
    if (!activeLead.tags.includes(cleaned)) {
      updateLead(activeLead.id, (item) => ({
        ...item,
        tags: [...item.tags, cleaned],
        updatedAt: 'Just now',
      }));
      showToast(`Tag "${cleaned}" added`);
    }
    setTagDraft('');
    setAddingTag(false);
  };

  const handleRemoveTag = (tag: string) => {
    if (!activeLead) return;
    updateLead(activeLead.id, (item) => ({
      ...item,
      tags: item.tags.filter((t) => t !== tag),
      updatedAt: 'Just now',
    }));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !noteDraft.trim()) return;
    const text = noteDraft.trim();
    updateLead(activeLead.id, (item) => ({
      ...item,
      notes: [{ id: `note-${Date.now()}`, text, time: 'Just now' }, ...item.notes],
      updatedAt: 'Just now',
    }));
    setNoteDraft('');
    setAddingNote(false);
    showToast(`Note added for ${activeLead.name}`);
  };

  const logActivity = (label: string) => {
    if (!activeLead) return;
    updateLead(activeLead.id, (item) => ({
      ...item,
      updatedAt: 'Just now',
      activities: [{ id: `act-${Date.now()}`, label, time: 'Just now' }, ...item.activities],
    }));
    setActivityMenuOpen(false);
    showToast(`${label} · ${activeLead.name}`);
  };

  const renderDetailPanel = (lead: DeskLeadItem) => (
    <div className="flex flex-col h-full bg-white dark:bg-[#1f0810]">
      {/* Panel Top Bar */}
      <div className="px-5 sm:px-6 py-3 border-b border-[#f0e5e2] dark:border-[#3d1722] flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSelectedLeadId(null);
            navigate('/sales/leads');
          }}
          className="text-xs font-medium text-[#6b524f] dark:text-[#d9c4c0] hover:text-[#960d32] dark:hover:text-[#ff9fb0] inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Open full page</span>
          <FiIcon name="arrow-up-right-from-square" size="xs" />
        </button>

        <button
          type="button"
          aria-label="Close lead details"
          onClick={() => setSelectedLeadId(null)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6b524f] dark:text-[#d9c4c0] hover:bg-[#f5ecea] dark:hover:bg-[#3a121f] hover:text-[#2b0a14] dark:hover:text-white transition-colors"
        >
          <FiIcon name="cross-small" size="md" />
        </button>
      </div>

      {/* Panel Body — balanced spacing so all content fits cleanly inside the 80% drawer */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
        {/* Header Row + Next Action Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-7 flex items-start gap-3.5 min-w-0">
            <span className="w-14 h-14 rounded-full bg-[#fdf2f4] dark:bg-[#4a1626] text-[#960d32] dark:text-[#ffb4c4] border border-[#f0cbd4] dark:border-[#6e2438] flex items-center justify-center text-base font-bold shrink-0">
              {getInitials(lead.name)}
            </span>

            <div className="min-w-0 flex-1 space-y-1.5">
              <h2 className="font-display text-lg font-bold tracking-tight text-[#2b0a14] dark:text-white leading-snug">
                {lead.name}
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#fdf2f4] dark:bg-[#3d1120] border border-[#f0cbd4] dark:border-[#5c1c2e] text-[11px] font-semibold text-[#960d32] dark:text-[#ffb4c4]">
                  {lead.stage}
                </span>
                <span className="font-mono text-xs font-bold text-[#2b0a14] dark:text-white tabular-nums">
                  {lead.score}
                </span>
                {lead.intent === 'high' && (
                  <span className="px-2 py-0.5 rounded-full bg-[#e3f4ea] dark:bg-[#173624] text-[10.5px] font-semibold text-[#17603c] dark:text-[#86efac]">
                    High intent
                  </span>
                )}
              </div>

              <p className="text-xs text-[#6b524f] dark:text-[#d9c4c0] truncate">
                {lead.company}
              </p>

              <div className="space-y-1 pt-0.5 text-xs text-[#6b524f] dark:text-[#b39a96]">
                <div className="flex items-center gap-1.5 font-mono">
                  <FiIcon name="phone-flip" size="xs" className="text-[#8c716d]" />
                  <span>{lead.phone}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FiIcon name="clock" size="xs" className="text-[#8c716d]" />
                  <span>
                    Source: {lead.source} · {lead.city}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  openCardDetail({
                    title: lead.name,
                    subtitle: `${lead.company}`,
                    badge: `${lead.stage} · Score ${lead.score}`,
                    badgeTone: lead.intent === 'high' ? 'green' : 'brand',
                    icon: 'user-check',
                    metricValue: lead.dealValue ? `₹${lead.dealValue.toLocaleString('en-IN')}` : `₹${lead.revenue.toLocaleString('en-IN')}`,
                    metricCaption: lead.dealValue ? 'Estimated deal value' : 'Recorded revenue',
                    fields: [
                      { label: 'Phone', value: lead.phone, tone: 'mono' },
                      { label: 'Source', value: `${lead.source} · ${lead.city}`, tone: 'default' },
                      { label: 'Stage', value: lead.stage, tone: 'brand' },
                      { label: 'Next Action', value: lead.nextAction, tone: 'green' },
                    ],
                  })
                }
                className="pt-1 text-xs font-semibold text-[#960d32] dark:text-[#ff9fb0] hover:underline inline-flex items-center gap-1"
              >
                <span>Customer 360</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Next Action Card */}
          <div className="md:col-span-5 rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#fdf2f4] dark:bg-[#3a121f] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                  <FiIcon name="calendar-clock" size="sm" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                    Next action
                  </div>
                  <div className="text-xs font-medium text-[#4d3634] dark:text-[#e6d5d2] mt-0.5 leading-snug">
                    {lead.nextScheduled ?? 'Nothing scheduled.'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setScheduling((v) => !v);
                  setScheduleDraft(lead.nextScheduled ?? '');
                }}
                className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#2a0d17] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white transition-colors shrink-0"
              >
                Schedule
              </button>
            </div>

            {scheduling && (
              <form onSubmit={handleSaveSchedule} className="space-y-2 pt-2 border-t border-[#ebdcd9] dark:border-[#3d1722]">
                <input
                  type="text"
                  value={scheduleDraft}
                  onChange={(e) => setScheduleDraft(e.target.value)}
                  placeholder="e.g. Tomorrow · 3:00 pm · Follow-up call"
                  className={formInputClass}
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setScheduling(false)}
                    className="h-7 px-2.5 rounded-md text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96] hover:bg-[#f5ecea] dark:hover:bg-[#36101c]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-7 px-3 rounded-md bg-[#960d32] hover:bg-[#7a0a28] text-white text-[11px] font-semibold"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* 3 Metric Cards: Revenue, Deal value, Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Revenue */}
          <div className="rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] p-4">
            <div className="text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">Revenue</div>
            <div className="mt-2 flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#86efac] flex items-center justify-center shrink-0">
                <FiIcon name="indian-rupee-sign" size="sm" />
              </span>
              <div className="font-mono text-base font-bold text-[#2b0a14] dark:text-white tabular-nums truncate">
                ₹{lead.revenue.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Deal value */}
          <div className="rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] p-4">
            <div className="text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">Deal value</div>
            <div className="mt-2 flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-[#3a121f] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="tags" size="sm" />
              </span>
              <div className="min-w-0 flex-1">
                {editingDealValue ? (
                  <form onSubmit={handleSaveDealValue} className="flex items-center gap-1">
                    <input
                      type="text"
                      autoFocus
                      value={dealValueDraft}
                      onChange={(e) => setDealValueDraft(e.target.value)}
                      placeholder="25000"
                      className="w-full h-7 px-2 rounded-md border border-[#960d32] bg-white dark:bg-[#2a0d17] text-xs font-mono text-[#2b0a14] dark:text-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-7 px-2 rounded-md bg-[#960d32] text-white text-[10.5px] font-semibold"
                    >
                      OK
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDealValueDraft(lead.dealValue ? String(lead.dealValue) : '');
                      setEditingDealValue(true);
                    }}
                    className="font-mono text-base font-bold text-[#2b0a14] dark:text-white hover:text-[#960d32] dark:hover:text-[#ff9fb0] inline-flex items-center gap-1.5 tabular-nums"
                  >
                    <span>
                      {lead.dealValue ? `₹${lead.dealValue.toLocaleString('en-IN')}` : 'Set'}
                    </span>
                    <span className="text-[11px] font-normal text-[#8c716d]">✎</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stage */}
          <div className="rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] p-4">
            <div className="text-[11px] font-medium text-[#6b524f] dark:text-[#b39a96]">Stage</div>
            <div className="mt-2 flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#fdf2f4] dark:bg-[#3a121f] text-[#960d32] dark:text-[#ff9fb0] flex items-center justify-center shrink-0">
                <FiIcon name="chart-line-up" size="sm" />
              </span>
              <select
                aria-label="Update lead stage"
                value={lead.stage}
                onChange={(e) => {
                  const next = e.target.value as DeskLeadItem['stage'];
                  updateLead(lead.id, (item) => ({
                    ...item,
                    stage: next,
                    updatedAt: 'Just now',
                    activities: [
                      { id: `act-${Date.now()}`, label: `Stage changed to ${next}`, time: 'Just now' },
                      ...item.activities,
                    ],
                  }));
                  showToast(`${lead.name} moved to ${next}`);
                }}
                className="min-w-0 px-2.5 py-0.5 rounded-full bg-[#fdf2f4] dark:bg-[#3d1120] border border-[#f0cbd4] dark:border-[#5c1c2e] text-xs font-semibold text-[#960d32] dark:text-[#ffb4c4] focus:outline-none focus:ring-2 focus:ring-[#e0506f]/40 cursor-pointer"
              >
                {DESK_STAGES.map((st) => (
                  <option key={st} value={st} className="bg-white dark:bg-[#240b13] text-[#2b0a14] dark:text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[#4d3634] dark:text-[#d9c4c0]">
            Quick actions
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => logActivity('WhatsApp outreach launched')}
              className="h-11 rounded-full bg-[#1f7a4d] hover:bg-[#17603c] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FiIcon name="comment" size="xs" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => logActivity('Email outreach launched')}
              className="h-11 rounded-full bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FiIcon name="envelope" size="xs" />
              <span>Email</span>
            </button>
            <button
              type="button"
              onClick={() => logActivity('Outbound call initiated')}
              className="h-11 rounded-full bg-[#dc4c64] hover:bg-[#c13b52] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FiIcon name="phone-call" size="xs" />
              <span>Call</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <div className="flex-1 relative">
              <button
                type="button"
                onClick={() => setActivityMenuOpen((v) => !v)}
                className="w-full h-10 px-4 rounded-full border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#1b070d] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <FiIcon name="plus" size="xs" />
                <span>Add activity</span>
                <FiIcon name="angle-small-down" size="xs" className="text-[#8c716d]" />
              </button>

              {activityMenuOpen && (
                <div className="absolute left-0 right-0 mt-1.5 z-20 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#2a0d17] shadow-lg py-1.5">
                  {[
                    'Log Call',
                    'Log Email',
                    'Log WhatsApp',
                    'Log Demo Meeting',
                    'Send Proposal',
                  ].map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => logActivity(act)}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#2b0a14] dark:text-[#f0e4e2] hover:bg-[#fdf2f4] dark:hover:bg-[#3d1120] transition-colors"
                    >
                      {act}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => logActivity('Enrolled in New Lead nurture sequence')}
              className="h-10 px-5 rounded-full border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#1b070d] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white transition-colors shrink-0"
            >
              Enrol
            </button>
          </div>
        </div>

        {/* 2-column bottom section so Tags, Recent Activity & Notes all sit visible without scrolling */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Tags + Recent Activity */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#4d3634] dark:text-[#d9c4c0]">Tags</div>
              <div className="flex flex-wrap items-center gap-2">
                {lead.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#f5ecea] dark:bg-[#36101c] text-xs font-medium text-[#4d3634] dark:text-[#f0e4e2]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      aria-label={`Remove tag ${tag}`}
                      onClick={() => handleRemoveTag(tag)}
                      className="text-[#8c716d] hover:text-[#960d32] dark:hover:text-[#ff9fb0]"
                    >
                      ×
                    </button>
                  </span>
                ))}

                {addingTag ? (
                  <form onSubmit={handleAddTag} className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      placeholder="Tag name"
                      className="h-8 w-28 px-2.5 rounded-full border border-[#960d32] bg-white dark:bg-[#1b070d] text-xs text-[#2b0a14] dark:text-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-full bg-[#960d32] text-white text-xs font-semibold"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingTag(false)}
                      className="h-8 px-2 text-xs text-[#8c716d]"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingTag(true)}
                    className="h-8 px-3 rounded-full border border-dashed border-[#d8c6c2] dark:border-[#5c2635] text-xs font-medium text-[#6b524f] dark:text-[#b39a96] hover:border-[#960d32] hover:text-[#960d32] dark:hover:text-[#ff9fb0] transition-colors"
                  >
                    + Tag
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#4d3634] dark:text-[#d9c4c0]">
                Recent activity
              </div>
              {lead.activities.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] px-3.5 py-3 text-xs text-[#8c716d] dark:text-[#9c8480]">
                  No activity logged yet.
                </div>
              ) : (
                <div className="divide-y divide-[#f3e8e5] dark:divide-[#3a121f] rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#1b070d]">
                  {lead.activities.map((a) => (
                    <div key={a.id} className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs">
                      <span className="text-[#2b0a14] dark:text-[#f0e4e2] truncate">{a.label}</span>
                      <span className="font-mono text-[10.5px] text-[#8c716d] dark:text-[#9c8480] shrink-0">
                        {a.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Notes Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] bg-[#fcf9f8] dark:bg-[#1b070d] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#fef3c7] dark:bg-[#3f2c0b] text-[#b45309] dark:text-[#fbbf24] flex items-center justify-center shrink-0">
                  <FiIcon name="document" size="xs" />
                </span>
                <h3 className="text-xs font-bold text-[#2b0a14] dark:text-white">Notes</h3>
              </div>

              <button
                type="button"
                onClick={() => setAddingNote((v) => !v)}
                className="h-8 px-3 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#2a0d17] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white transition-colors"
              >
                Add note
              </button>
            </div>

            {addingNote && (
              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  autoFocus
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write a call summary, pricing context, or next step..."
                  className={formTextareaClass}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingNote(false)}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-[#6b524f] dark:text-[#b39a96] hover:bg-[#f5ecea] dark:hover:bg-[#36101c]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-8 px-3.5 rounded-lg bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
                  >
                    Save note
                  </button>
                </div>
              </form>
            )}

            {lead.notes.length === 0 ? (
              <p className="text-xs text-[#8c716d] dark:text-[#9c8480]">No notes added yet.</p>
            ) : (
              <div className="space-y-2">
                {lead.notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#471c28] px-3.5 py-2.5 text-xs space-y-1"
                  >
                    <p className="text-[#2b0a14] dark:text-[#f0e4e2] leading-relaxed">{n.text}</p>
                    <div className="font-mono text-[10.5px] text-[#8c716d] dark:text-[#9c8480]">
                      {n.time}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Timestamps */}
      <div className="px-5 py-3 border-t border-[#f0e5e2] dark:border-[#3d1722] bg-[#fcf9f8] dark:bg-[#1a070c] flex flex-wrap items-center gap-4 text-[11px] text-[#8c716d] dark:text-[#9c8480] shrink-0">
        <span>Created {lead.createdAt}</span>
        <span>Last updated {lead.updatedAt}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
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
          onClick={() => showToast('Desk queues refreshed')}
          className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] hover:border-[#960d32] text-xs font-semibold text-[#2b0a14] dark:text-white inline-flex items-center gap-1.5 transition-colors"
        >
          <FiIcon name="refresh" size="xs" />
          <span>Refresh data</span>
        </button>
      </div>

      {/* 5 Priority Queue Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {queues.map((q) => {
          const isActive = q.key === activeQueueKey;
          return (
            <button
              key={q.key}
              type="button"
              onClick={() => {
                setActiveQueueKey(q.key);
                setSelectedLeadId(null);
                resetPanelForms();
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
                    className={
                      isActive
                        ? 'text-[#960d32] dark:text-[#ff9fb0]'
                        : 'text-[#6b524f] dark:text-[#b39a96]'
                    }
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

      {/* Full-Width Priority Queue */}
      <section className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2 px-0.5">
          <div>
            <h2 className="font-display text-sm font-bold text-[#2b0a14] dark:text-white flex items-center gap-1.5">
              <FiIcon name={activeQueue.icon} size="xs" className="text-[#960d32] dark:text-[#ff9fb0]" />
              <span>{activeQueue.title}</span>
            </h2>
            <p className="text-[11px] text-[#8c716d] dark:text-[#b39a96] mt-0.5">
              {activeQueue.subtitle} · Click any lead to open details from the right.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f5ecea] dark:bg-[#36101c] text-[#6b524f] dark:text-[#d9c4c0] tabular-nums shrink-0">
            {activeQueue.items.length} shown
          </span>
        </div>

        {activeQueue.items.length === 0 ? (
          <div className="py-14 text-center text-xs text-[#17603c] dark:text-[#86efac] font-medium">
            Queue cleared — great job!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {activeQueue.items.map((item) => {
              const isSelected = activeLead?.id === item.id;
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => selectLead(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectLead(item.id);
                    }
                  }}
                  className={`rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'border-[#960d32] dark:border-[#ff8ea3] bg-[#fdf2f4]/70 dark:bg-[#36101c]/70 ring-1 ring-[#960d32]/20'
                      : 'border-[#ebdcd9] dark:border-[#471c28] bg-[#fcf9f8] dark:bg-[#1b070d] hover:border-[#d4a5b0] dark:hover:border-[#78263d]'
                  }`}
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#2b0a14] dark:text-white truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#6b524f] dark:text-[#b39a96] truncate mt-0.5">
                          {item.company}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#fdf2f4] dark:bg-[#3d1120] border border-[#f0cbd4] dark:border-[#5c1c2e] text-[10px] font-semibold text-[#960d32] dark:text-[#ffb4c4] shrink-0">
                        {item.stage}
                      </span>
                    </div>

                    <div className="space-y-0.5 text-[11px]">
                      <div className="font-semibold text-[#960d32] dark:text-[#ff9fb0]">
                        {item.statusLabel}
                      </div>
                      <div className="text-[#4d3634] dark:text-[#d9c4c0] truncate">
                        {item.nextAction}
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#f0e5e2] dark:border-[#3d1722]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(['Snooze 2d', 'To nurture', 'Won', 'Lost'] as const).map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => handleAction(activeQueueKey, item.id, item.name, act)}
                        className={`h-7 px-2.5 rounded-full border text-[11px] font-medium transition-colors ${
                          act === 'Won'
                            ? 'border-[#b9e1ca] dark:border-[#24593b] bg-[#e3f4ea]/60 dark:bg-[#173624]/60 text-[#17603c] dark:text-[#86efac] hover:bg-[#1f7a4d] hover:text-white'
                            : act === 'Lost'
                            ? 'border-[#f3c2bd] dark:border-[#6e2424] bg-[#fde8e6]/60 dark:bg-[#331012]/60 text-[#b42318] dark:text-[#fca5a5] hover:bg-[#b42318] hover:text-white'
                            : 'border-[#dfd0cc] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#e6d5d2] hover:border-[#960d32] hover:text-[#960d32] dark:hover:text-[#ff9fb0]'
                        }`}
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Right-Side Lead Detail Slide-over Drawer — 80% width on desktop, full width on mobile */}
      {activeLead && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={activeLead.name}
        >
          <div
            className="card-detail-backdrop fixed inset-0 bg-[#1b070d]/45 dark:bg-black/60 backdrop-blur-[1.5px]"
            onClick={() => setSelectedLeadId(null)}
          />
          <aside className="drawer-slide-in relative z-10 h-[100dvh] w-full sm:w-[92vw] lg:w-[85vw] xl:w-[80vw] flex flex-col bg-white dark:bg-[#1f0810] border-l border-[#ebdcd9] dark:border-[#4d202b] shadow-2xl overflow-hidden">
            {renderDetailPanel(activeLead)}
          </aside>
        </div>
      )}
    </div>
  );
}


export function SalesListsPage() {
  const { showToast } = useAdmin();
  const [lists, setLists] = useState<Array<{ id: string; name: string; contacts: number; created: string }>>([
    { id: 'ls-1', name: 'Pune Career Coaches Q4', contacts: 142, created: '19 Dec 2026' },
    { id: 'ls-2', name: 'Nagpur Tech Mentors', contacts: 88, created: '16 Dec 2026' },
    { id: 'ls-3', name: 'Dormant Hosts (30d+ Inactive)', contacts: 64, created: '12 Dec 2026' },
    { id: 'ls-4', name: 'Digital Product Creators', contacts: 215, created: '08 Dec 2026' },
    { id: 'ls-5', name: 'LinkedIn Inbound Leads', contacts: 109, created: '03 Dec 2026' },
  ]);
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
