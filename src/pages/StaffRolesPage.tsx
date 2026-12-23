import { useState } from 'react';
import { FiIcon } from '../components/common/FiIcon';
import { KpiStatCard } from '../components/common/KpiStatCard';
import { FormModal, formInputClass, formLabelClass } from '../components/common/FormModal';
import { useAdmin } from '../context/AdminContext';
import {
  AccountManager,
  INITIAL_MANAGERS,
  INITIAL_STAFF,
  StaffMember,
} from '../data/adminModulesData';

export function StaffRolesPage() {
  const { showToast, openCardDetail } = useAdmin();
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [managers, setManagers] = useState<AccountManager[]>(INITIAL_MANAGERS);

  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [sName, setSName] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sUsername, setSUsername] = useState('');
  const [sRole, setSRole] = useState<StaffMember['role']>('Operations Admin');

  const [mgrModalOpen, setMgrModalOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mPhone, setMPhone] = useState('');

  const activeStaff = staff.filter((s) => s.status === 'Active').length;
  const superAdmins = staff.filter((s) => s.role === 'Super Admin').length;

  const openAddStaff = () => {
    setEditingStaff(null);
    setSName('');
    setSEmail('');
    setSUsername('');
    setSRole('Operations Admin');
    setStaffModalOpen(true);
  };

  const openEditStaff = (member: StaffMember) => {
    setEditingStaff(member);
    setSName(member.name);
    setSEmail(member.email);
    setSUsername(member.username);
    setSRole(member.role);
    setStaffModalOpen(true);
  };

  const saveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const handle = sUsername.trim().startsWith('@')
      ? sUsername.trim()
      : `@${sUsername.trim().replace(/[^a-zA-Z0-9_]/g, '').toLowerCase()}`;

    if (editingStaff) {
      setStaff((prev) =>
        prev.map((m) =>
          m.id === editingStaff.id
            ? { ...m, name: sName.trim(), email: sEmail.trim(), username: handle, role: sRole }
            : m
        )
      );
      showToast(`Updated ${sName.trim()}.`, 'success');
    } else {
      setStaff((prev) => [
        {
          id: `st-${Date.now()}`,
          name: sName.trim(),
          email: sEmail.trim(),
          username: handle,
          role: sRole,
          lastLogin: '—',
          status: 'Active',
        },
        ...prev,
      ]);
      showToast(`Invited ${sName.trim()} (${sRole}).`, 'success');
    }
    setStaffModalOpen(false);
  };

  const saveManager = (e: React.FormEvent) => {
    e.preventDefault();
    setManagers((prev) => [
      {
        id: `mgr-${Date.now()}`,
        name: mName.trim(),
        email: mEmail.trim(),
        phone: mPhone.trim() || '—',
        status: 'Active',
      },
      ...prev,
    ]);
    setMName('');
    setMEmail('');
    setMPhone('');
    setMgrModalOpen(false);
    showToast(`Added account manager "${mName.trim()}".`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#2b0a14] dark:text-white leading-tight">
            Staff &amp; Roles
          </h1>
          <p className="text-sm text-[#6b524f] dark:text-[#b39a96] mt-1">
            Admin accounts and their access level. Super Admin only.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddStaff}
          className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <FiIcon name="plus" size="xs" />
          <span>Add Staff</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        <KpiStatCard
          label="Total Staff"
          value={staff.length}
          icon="users"
          tone="brand"
          trend={`${activeStaff} active`}
          trendDirection="up"
          trendLabel="admin seats"
          infoText="All admin console accounts configured for Meeticulous."
          onClick={() =>
            openCardDetail({
              title: 'Admin Seats',
              subtitle: 'Role distribution',
              icon: 'users',
              metricValue: staff.length,
              chartData: [
                { name: 'Super Admin', value: superAdmins, color: '#960d32' },
                { name: 'Other Roles', value: Math.max(0, staff.length - superAdmins), color: '#0284c7' },
              ],
              fields: [
                { label: 'Total Seats', value: staff.length, tone: 'mono' },
                { label: 'Active', value: activeStaff, tone: 'green' },
                { label: 'Inactive', value: staff.length - activeStaff, tone: 'danger' },
                { label: 'Super Admins', value: superAdmins, tone: 'brand' },
              ],
            })
          }
        />
        <KpiStatCard
          label="Super Admins"
          value={superAdmins}
          icon="shield-check"
          tone="blue"
          trend="Full access"
          trendDirection="neutral"
          trendLabel="system + security"
          infoText="Accounts with unrestricted access across finance, staff, and security settings."
        />
        <KpiStatCard
          label="Account Managers"
          value={managers.length}
          icon="user-check"
          tone="green"
          trend="Host owners"
          trendDirection="neutral"
          trendLabel="assign in Host 360"
          infoText="Dedicated managers assigned to own high-priority host relationships."
        />
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                <th className="py-3 px-4 text-left font-semibold">Name</th>
                <th className="py-3 px-3 text-left font-semibold">Username</th>
                <th className="py-3 px-3 text-left font-semibold">Role</th>
                <th className="py-3 px-3 text-left font-semibold">Last login</th>
                <th className="py-3 px-3 text-left font-semibold">Status</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
              {staff.map((m) => (
                <tr key={m.id} className="hover:bg-[#fbf5f3]/60 dark:hover:bg-[#2d0e18]/60">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#2b0a14] dark:text-white">{m.name}</div>
                    <div className="text-[11px] text-[#8c716d] dark:text-[#9c8480]">{m.email}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[#6b524f] dark:text-[#d9c4c0]">
                    {m.username}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-[#fdf2f4] dark:bg-[#3d0516] text-[#960d32] dark:text-[#ff9fb0] text-[11px] font-semibold whitespace-nowrap">
                      {m.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#6b524f] dark:text-[#b39a96] whitespace-nowrap">
                    {m.lastLogin}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        m.status === 'Active'
                          ? 'bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80]'
                          : 'bg-[#f5ecea] dark:bg-[#3a121f] text-[#6b524f] dark:text-[#b39a96]'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => openEditStaff(m)}
                        className="text-[#4d3634] dark:text-[#d9c4c0] hover:text-[#960d32] dark:hover:text-[#ff9fb0]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast(`Password reset link sent to ${m.email}.`, 'info')}
                        className="text-[#6b524f] dark:text-[#b39a96] hover:text-[#2b0a14] dark:hover:text-white"
                      >
                        Reset PW
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = m.status === 'Active' ? 'Inactive' : 'Active';
                          setStaff((prev) =>
                            prev.map((x) => (x.id === m.id ? { ...x, status: next } : x))
                          );
                          showToast(`${m.name} marked ${next}.`, next === 'Active' ? 'success' : 'warning');
                        }}
                        className={
                          m.status === 'Active'
                            ? 'text-[#b42318] dark:text-[#fca5a5] hover:underline'
                            : 'text-[#17603c] dark:text-[#4ade80] hover:underline'
                        }
                      >
                        {m.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Account Managers */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#2b0a14] dark:text-white">
              Account Managers
            </h2>
            <p className="text-xs text-[#6b524f] dark:text-[#b39a96]">
              People who own hosts. Assign them from Host 360.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMgrModalOpen(true)}
            className="h-9 px-4 rounded-xl bg-[#960d32] hover:bg-[#7a0a28] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FiIcon name="plus" size="xs" />
            <span>Add Manager</span>
          </button>
        </div>

        <div className="bg-white dark:bg-[#240b13] border border-[#ebdcd9] dark:border-[#4d202b] rounded-2xl overflow-hidden">
          {managers.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8c716d] dark:text-[#9c8480]">
              No account managers added yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#ebdcd9] dark:border-[#3f1823] text-[#6b524f] dark:text-[#b39a96] bg-[#fbf5f3]/60 dark:bg-[#1b070d]/40">
                    <th className="py-2.5 px-4 text-left font-semibold">Name</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Email</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Phone</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Status</th>
                    <th className="py-2.5 px-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e5e2] dark:divide-[#3a121f]">
                  {managers.map((mgr) => (
                    <tr key={mgr.id}>
                      <td className="py-2.5 px-4 font-semibold text-[#2b0a14] dark:text-white">{mgr.name}</td>
                      <td className="py-2.5 px-3 text-[#6b524f] dark:text-[#b39a96]">{mgr.email}</td>
                      <td className="py-2.5 px-3 font-mono text-[#6b524f] dark:text-[#b39a96]">{mgr.phone}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-[#e3f4ea] dark:bg-[#173624] text-[#17603c] dark:text-[#4ade80] text-[11px] font-semibold">
                          {mgr.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setManagers((prev) => prev.filter((x) => x.id !== mgr.id));
                            showToast(`Removed ${mgr.name}.`, 'info');
                          }}
                          className="text-[#b42318] dark:text-[#fca5a5] font-semibold hover:underline"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <FormModal
        open={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        onSubmit={saveStaff}
        title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
        submitLabel={editingStaff ? 'Save changes' : 'Add staff'}
      >
        <div className="space-y-3">
          <div>
            <label className={formLabelClass}>Full Name</label>
            <input required value={sName} onChange={(e) => setSName(e.target.value)} className={formInputClass} />
          </div>
          <div>
            <label className={formLabelClass}>Email</label>
            <input type="email" required value={sEmail} onChange={(e) => setSEmail(e.target.value)} className={formInputClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={formLabelClass}>Username</label>
              <input required value={sUsername} onChange={(e) => setSUsername(e.target.value)} placeholder="@name" className={`${formInputClass} font-mono`} />
            </div>
            <div>
              <label className={formLabelClass}>Role</label>
              <select value={sRole} onChange={(e) => setSRole(e.target.value as StaffMember['role'])} className={formInputClass}>
                <option value="Super Admin">Super Admin</option>
                <option value="Operations Admin">Operations Admin</option>
                <option value="Finance Admin">Finance Admin</option>
                <option value="Support Lead">Support Lead</option>
              </select>
            </div>
          </div>
        </div>
      </FormModal>

      <FormModal
        open={mgrModalOpen}
        onClose={() => setMgrModalOpen(false)}
        onSubmit={saveManager}
        title="Add Account Manager"
        submitLabel="Add Manager"
      >
        <div className="space-y-3">
          <div>
            <label className={formLabelClass}>Name</label>
            <input required value={mName} onChange={(e) => setMName(e.target.value)} className={formInputClass} />
          </div>
          <div>
            <label className={formLabelClass}>Email</label>
            <input type="email" required value={mEmail} onChange={(e) => setMEmail(e.target.value)} className={formInputClass} />
          </div>
          <div>
            <label className={formLabelClass}>Phone</label>
            <input value={mPhone} onChange={(e) => setMPhone(e.target.value)} placeholder="+91…" className={`${formInputClass} font-mono`} />
          </div>
        </div>
      </FormModal>
    </div>
  );
}
