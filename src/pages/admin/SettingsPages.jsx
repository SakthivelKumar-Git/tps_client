import React, { useState, useEffect } from 'react';
import { Plus, Shield, Save, Eye, EyeOff } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const ROLES = ['Super Admin', 'Admin', 'Manager', 'Sales Employee', 'Service Technician'];

export function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Sales Employee', password: '', isActive: true });

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getUsers();
      setUsers(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;
      if (editing) {
        await api.updateUser(editing.id, payload);
        toast.success(`User "${payload.name}" updated`);
      } else {
        await api.createUser(payload);
        toast.success(`User "${payload.name}" created`);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save user');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Admin Users</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage portal login accounts and assign role-based access levels.
        </p>
      </div>

      <DataTable
        title="Users"
        data={users}
        loading={loading}
        onEdit={(r) => { setEditing(r); setForm({ name: r.name, email: r.email, phone: r.phone || '', role: r.role, password: '', isActive: r.isActive !== false }); setModalOpen(true); }}
        onDelete={async (r) => { await api.deleteUser(r.id); load(); }}
        exportFilename="tps-admin-users"
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
          { key: 'role', label: 'Role', render: (r) => <span className="font-semibold text-[#6255F5]">{r.role}</span> },
          { key: 'lastLogin', label: 'Last Login', render: (r) => formatDate(r.lastLogin, true) },
          { key: 'isActive', label: 'Status', render: (r) => <StatusBadge status={r.isActive !== false ? 'Active' : 'Inactive'} /> }
        ]}
        primaryAction={
          <button
            type="button"
            onClick={() => { setEditing(null); setForm({ name: '', email: '', phone: '', role: 'Sales Employee', password: '', isActive: true }); setModalOpen(true); }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add User
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit User ${editing.name}` : 'Create Admin / Staff User'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Full Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Email *</label><input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Role *</label>
              <CustomSelect searchable={false} value={form.role} onChange={(val) => setForm({ ...form, role: val })} options={ROLES} />
            </div>
          </div>
          <div>
            <label className={labelCls}>{editing ? 'New Password (leave blank to keep current)' : 'Password *'}</label>
            <input type="password" required={!editing} minLength={6} className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Account Active</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save User</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function RolesPermissionsPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRoles().then((r) => setRoles(r || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Roles &amp; Permissions</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Role-based access matrix enforced across backend APIs and admin routes.
        </p>
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading roles...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.id || r.name} className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#6255F5]" />
                  <h3 className="font-heading font-bold text-base">{r.name}</h3>
                </div>
                <StatusBadge status="Active" />
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{r.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(r.permissions || []).map((p) => (
                  <span key={p} className="px-2 py-0.5 rounded-md bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-mono">
                    {p === '*' ? 'ALL PERMISSIONS (*)' : p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CompanySettingsPage() {
  const [form, setForm] = useState({});
  const [timeSlotsText, setTimeSlotsText] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api.getCompanySettings().then((s) => {
      if (s) {
        setForm(s);
        setTimeSlotsText((s.timeSlots || []).join('\n'));
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const timeSlots = timeSlotsText.split('\n').map((s) => s.trim()).filter(Boolean);
    await api.updateCompanySettings({ ...form, timeSlots });
    setSaved('Company settings updated successfully.');
    setTimeout(() => setSaved(''), 3000);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-2xl">Company &amp; Time Slot Settings</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Configure TRUE POWER SOLUTIONS contact details, service time slots, and reminder thresholds.
        </p>
      </div>

      <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4`}>
        {saved && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">{saved}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Company Name</label><input className={inputCls} value={form.companyName || ''} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
          <div><label className={labelCls}>Proprietor / Head</label><input className={inputCls} value={form.proprietor || ''} onChange={(e) => setForm({ ...form, proprietor: e.target.value })} /></div>
          <div><label className={labelCls}>Primary Phone</label><input className={inputCls} value={form.primaryPhone || ''} onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })} /></div>
          <div><label className={labelCls}>Secondary Phone</label><input className={inputCls} value={form.secondaryPhone || ''} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></div>
          <div><label className={labelCls}>Official Email</label><input className={inputCls} value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className={labelCls}>GST Number</label><input className={inputCls} value={form.gstNumber || ''} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
        </div>
        <div><label className={labelCls}>Office Address</label><textarea rows={2} className={inputCls} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div><label className={labelCls}>Service Time Slots (one per line)</label><textarea rows={4} className={inputCls} value={timeSlotsText} onChange={(e) => setTimeSlotsText(e.target.value)} /></div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
          <Save className="w-4 h-4" /> Save Company Settings
        </button>
      </form>
    </div>
  );
}

export function ProfileSettingsPage() {
  const { user, setUser, applySessionUpdate } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');

    if (form.newPassword) {
      if (!form.currentPassword) {
        return setErr('Please enter your current password to set a new password.');
      }
      if (form.newPassword.length < 8 || !/^(?=.*[A-Za-z])(?=.*[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(form.newPassword)) {
        return setErr('New password must be at least 8 characters and include letters plus a number or symbol.');
      }
      if (form.newPassword !== form.confirmNewPassword) {
        return setErr('New password and Confirm New Password do not match.');
      }
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: form.name,
        phone: form.phone,
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      if (res.token && res.user && applySessionUpdate) {
        applySessionUpdate(res.token, res.user);
      } else if (res.user) {
        setUser(res.user);
        localStorage.setItem('tps_user', JSON.stringify(res.user));
      }
      setMsg(res.message || 'Profile updated successfully');
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirmNewPassword: '' }));
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="font-heading font-bold text-2xl">Profile Settings</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">Update your personal details and change your account password.</p>
      </div>
      <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4`}>
        {msg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">{msg}</div>}
        {err && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs font-semibold">{err}</div>}
        <div><label className={labelCls}>Full Name</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className={labelCls}>Email (read-only)</label><input disabled className={inputCls} value={user?.email || ''} /></div>
        <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>

        <div className="border-t border-[#E5EAF2] dark:border-[#30313D] pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-sm">Change Password</h3>
            <button type="button" onClick={() => setShowPwd((v) => !v)} className="text-xs text-[#6255F5] inline-flex items-center gap-1 font-semibold">
              {showPwd ? <><EyeOff className="w-3.5 h-3.5" /> Hide</> : <><Eye className="w-3.5 h-3.5" /> Show</>}
            </button>
          </div>
          <div>
            <label className={labelCls}>Current Password</label>
            <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} placeholder="Required only when changing password" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>New Password</label>
              <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Min 8 chars, letters + digit/symbol" />
            </div>
            <div>
              <label className={labelCls}>Confirm New Password</label>
              <input type={showPwd ? 'text' : 'password'} className={inputCls} value={form.confirmNewPassword} onChange={(e) => setForm({ ...form, confirmNewPassword: e.target.value })} placeholder="Re-enter new password" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
          <Save className="w-4 h-4" /> {saving ? 'Updating...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
}
