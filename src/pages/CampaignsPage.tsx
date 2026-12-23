import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiIcon } from '../components/common/FiIcon';
import { FormModal, formInputClass, formLabelClass, formTextareaClass } from '../components/common/FormModal';
import { useAdmin } from '../context/AdminContext';
import { CampaignRecord, INITIAL_CAMPAIGNS } from '../data/adminModulesData';

export function CampaignsPage() {
  const navigate = useNavigate();
  const { showToast } = useAdmin();
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>(INITIAL_CAMPAIGNS);
  const [modalChannel, setModalChannel] = useState<'Email' | 'WhatsApp' | 'Push' | null>(null);
  const [cName, setCName] = useState('');
  const [cAudience, setCAudience] = useState('All opted-in hosts (312)');
  const [cMessage, setCMessage] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalChannel) return;
    const total = cAudience.includes('312') ? 312 : cAudience.includes('84') ? 84 : 196;
    const rec: CampaignRecord = {
      id: `cmp-${Date.now()}`,
      name: cName.trim(),
      channel: modalChannel,
      status: 'Scheduled',
      sent: 0,
      total,
      created: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
    };
    setCampaigns((prev) => [rec, ...prev]);
    setModalChannel(null);
    setCName('');
    setCMessage('');
    showToast(`${rec.channel} campaign "${rec.name}" scheduled.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Campaigns
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Targeted Email, WhatsApp &amp; Push campaigns to consented segments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/marketing/templates')}
            className="h-9 px-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            WhatsApp templates
          </button>
          <button
            type="button"
            onClick={() => showToast('Synced 312 consented contacts.', 'success')}
            className="h-9 px-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            Sync contacts
          </button>
          <button
            type="button"
            onClick={() => setModalChannel('WhatsApp')}
            className="h-9 px-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            Template campaign
          </button>
          <button
            type="button"
            onClick={() => setModalChannel('Push')}
            className="h-9 px-3.5 rounded-xl border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-semibold text-[#2b0a14] dark:text-white hover:border-[#960d32]"
          >
            Create Push
          </button>
          <button
            type="button"
            onClick={() => setModalChannel('Email')}
            className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold"
          >
            Create Email
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                <th className="py-3 px-4 text-left font-semibold">Campaign</th>
                <th className="py-3 px-3 text-left font-semibold">Channel</th>
                <th className="py-3 px-3 text-left font-semibold">Status</th>
                <th className="py-3 px-3 text-right font-semibold">Sent / Total</th>
                <th className="py-3 px-3 text-left font-semibold">Created</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#8c716d] dark:text-[#9c8480]">
                    No campaigns yet.
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                    <td className="py-3 px-4 font-semibold text-[#2b0a14] dark:text-white">{c.name}</td>
                    <td className="py-3 px-3">{c.channel}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          c.status === 'Sent'
                            ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]'
                            : 'bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0]'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {c.sent} / {c.total}
                    </td>
                    <td className="py-3 px-3 text-[#6b524f] dark:text-[#b39a96]">{c.created}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {c.status !== 'Sent' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCampaigns((prev) =>
                              prev.map((x) =>
                                x.id === c.id ? { ...x, status: 'Sent', sent: x.total } : x
                              )
                            );
                            showToast(`Sent "${c.name}" to ${c.total} recipients.`, 'success');
                          }}
                          className="text-[#17603c] dark:text-[#4ade80] font-semibold hover:underline"
                        >
                          Send now
                        </button>
                      ) : (
                        <span className="text-[#8c716d]">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FormModal
        open={Boolean(modalChannel)}
        onClose={() => setModalChannel(null)}
        onSubmit={handleCreate}
        title={`Create ${modalChannel ?? ''} Campaign`}
        icon="paper-plane"
        submitLabel="Schedule"
      >
        <div className="space-y-3">
          <div>
            <label className={formLabelClass}>Campaign Name</label>
            <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="e.g. Year-End Pro Offer" className={formInputClass} />
          </div>
          <div>
            <label className={formLabelClass}>Segment</label>
            <select value={cAudience} onChange={(e) => setCAudience(e.target.value)} className={formInputClass}>
              <option>All opted-in hosts (312)</option>
              <option>Active hosts with services (196)</option>
              <option>Dormant hosts 30d+ (84)</option>
            </select>
          </div>
          <div>
            <label className={formLabelClass}>Message Preview</label>
            <textarea rows={3} required value={cMessage} onChange={(e) => setCMessage(e.target.value)} placeholder="Write your message…" className={formTextareaClass} />
          </div>
        </div>
      </FormModal>
    </div>
  );
}
