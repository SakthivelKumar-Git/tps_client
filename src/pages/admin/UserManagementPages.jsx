import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Plus,
  Shield,
  ShieldCheck,
  KeyRound,
  UserCheck,
  UserX,
  SlidersHorizontal,
  RotateCcw,
  Save,
  Eye,
  EyeOff,
  Loader2,
  Clock,
  CheckCircle2,
  Ban,
  ArrowLeft,
  Trash2
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { ConfirmationModal, useToast } from '../../components/admin/FeedbackModals';
import { AdminModal, DetailDrawer } from '../../components/admin/AdminModal';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const ROLE_OPTIONS = [
  'Super Admin',
  'Admin',
  'Manager',
  'Senior Sales Executive',
  'Sales Executive',
  'Business Development Executive',
  'Service Technician',
  'Data Entry',
  'Accountant',
  'System Admin'
];

const DEPARTMENTS = [
  'Administration',
  'Sales',
  'Business Development',
  'Finance & Accounts',
  'IT & Systems',
  'Technical Service',
  'Operations'
];

// ==================== /admin/users ====================
export function UsersManagementPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ role: 'All', status: 'All', department: 'All' });

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showPwd, setShowPwd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    designation: 'Sales Executive',
    role: 'Sales Executive',
    department: 'Sales',
    reportingManager: '',
    password: '',
    isActive: true,
    portalAccess: true
  });

  const [viewDrawer, setViewDrawer] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [resettingPwd, setResettingPwd] = useState(false);

  const isSuperAdmin = currentUser?.role === 'Super Admin';
  const [roleNames, setRoleNames] = useState(ROLE_OPTIONS);

  useEffect(() => {
    api.getRbacRoles()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setRoleNames(list.map((r) => r.name));
        }
      })
      .catch(() => {});
  }, []);

  const assignableRoles = useMemo(() => {
    if (isSuperAdmin) return roleNames;
    if (currentUser?.role === 'Admin') return roleNames.filter((r) => r !== 'Super Admin');
    return ['Senior Sales Executive', 'Sales Executive', 'Business Development Executive', 'Service Technician', 'Data Entry'];
  }, [isSuperAdmin, currentUser, roleNames]);

  const loadUsers = useCallback(
    async (pageOverride) => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getRbacUsers({
          page: pageOverride ?? pagination.page,
          limit: pagination.limit,
          search,
          role: filters.role,
          status: filters.status,
          department: filters.department
        });
        setUsers(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load user accounts');
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit, search, filters]
  );

  useEffect(() => {
    loadUsers(1);
  }, [search, filters, pagination.limit]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!editing && (!form.password || form.password.length < 8)) {
      toast.error('Temporary password must be at least 8 characters long.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form };
      if (editing) {
        delete payload.password;
        await api.updateRbacUser(editing.id, payload);
        toast.success(`User "${form.name}" updated`);
      } else {
        await api.createRbacUser(payload);
        toast.success(`User "${form.name}" created with forced first-login password change`);
      }
      setModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save user account');
    } finally {
      setSaving(false);
    }
  };

  const confirmStatusToggle = async () => {
    if (!statusTarget || togglingStatus) return;
    setTogglingStatus(true);
    try {
      const nextState = !statusTarget.isActive;
      await api.toggleRbacUserStatus(statusTarget.id, nextState);
      toast.success(`${statusTarget.name} ${nextState ? 'activated' : 'deactivated'}`);
      setStatusTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update status');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetTarget || resettingPwd) return;
    if (newPwd.length < 8 || !/^(?=.*[A-Za-z])(?=.*[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(newPwd)) {
      toast.error('Password must be 8+ chars with letters and numbers/symbols.');
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error('Passwords do not match.');
      return;
    }
    setResettingPwd(true);
    try {
      const res = await api.resetRbacUserPassword(resetTarget.id, newPwd, true);
      toast.success(res.message || `Password reset for ${resetTarget.name}`);
      setResetTarget(null);
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setResettingPwd(false);
    }
  };

  const columns = [
    {
      key: 'employeeId',
      label: 'Employee ID',
      sortable: true,
      render: (r) => <span className="font-bold text-[#6255F5] dark:text-[#7185FF]">{r.employeeId || '—'}</span>
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-semibold text-[#172B45] dark:text-[#F5F6FA]">{r.name}</div>
          {r.mustChangePassword && (
            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Pending first password change</span>
          )}
        </div>
      )
    },
    { key: 'email', label: 'Email' },
    { key: 'designation', label: 'Designation', render: (r) => r.designation || r.role },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#6255F5]/10 text-[#6255F5] dark:bg-[#7185FF]/15 dark:text-[#7185FF]">
          {r.role}
        </span>
      )
    },
    { key: 'department', label: 'Department', render: (r) => r.department || '—' },
    {
      key: 'reportingManager',
      label: 'Reporting Manager',
      render: (r) => r.reportingManager?.name || '—'
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => <StatusBadge status={r.isActive !== false ? 'Active' : 'Inactive'} />
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      render: (r) => (r.lastLogin ? formatDate(r.lastLogin, true) : 'Never')
    }
  ];

  const extraActions = [
    ...(isSuperAdmin
      ? [
          {
            label: 'Configure Access / Permissions',
            icon: SlidersHorizontal,
            onClick: (r) => navigate(`/admin/permissions/${r.id}`)
          }
        ]
      : []),
    ...(hasPermission('users.activate') || hasPermission('users.edit')
      ? [
          {
            label: 'Activate / Deactivate',
            icon: UserCheck,
            onClick: (r) => setStatusTarget(r)
          }
        ]
      : []),
    ...(hasPermission('users.resetPassword')
      ? [
          {
            label: 'Reset Password',
            icon: KeyRound,
            onClick: (r) => {
              setResetTarget(r);
              setNewPwd('');
              setConfirmPwd('');
              setShowResetPwd(false);
            }
          }
        ]
      : [])
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">User &amp; Access Management</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Hierarchical RBAC accounts, reporting structure, portal access controls, and individual overrides.
          </p>
        </div>
        {isSuperAdmin && (
          <div className="flex items-center gap-2">
            <Link
              to="/admin/roles"
              className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-[#6255F5]" /> Roles Matrix
            </Link>
            <Link
              to="/admin/permissions"
              className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6255F5]" /> Permissions Editor
            </Link>
          </div>
        )}
      </div>

      <DataTable
        title="CRM & Employee Accounts"
        columns={columns}
        data={users}
        loading={loading}
        error={error}
        onRetry={() => loadUsers()}
        pagination={pagination}
        onPageChange={(p) => loadUsers(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search Employee ID, name, email, designation..."
        filters={[
          { key: 'role', label: 'Role', options: roleNames },
          { key: 'department', label: 'Dept', options: DEPARTMENTS },
          { key: 'status', label: 'Status', options: ['Active', 'Inactive'] }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ role: 'All', status: 'All', department: 'All' })}
        onView={(r) => setViewDrawer(r)}
        onEdit={
          hasPermission('users.edit')
            ? (r) => {
                if (r.role === 'Super Admin' && !isSuperAdmin) {
                  toast.error('Super Admin account cannot be modified by non-Super Admin users.');
                  return;
                }
                setEditing(r);
                setForm({
                  name: r.name,
                  email: r.email,
                  phone: r.phone || '',
                  designation: r.designation || r.role,
                  role: r.role,
                  department: r.department || 'Operations',
                  reportingManager: r.reportingManager?._id || r.reportingManager?.id || '',
                  password: '',
                  isActive: r.isActive !== false,
                  portalAccess: r.portalAccess !== false
                });
                setModalOpen(true);
              }
            : undefined
        }
        extraRowActions={extraActions}
        exportFilename="tps-rbac-users"
        primaryAction={
          hasPermission('users.create') && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setShowPwd(false);
                setForm({
                  name: '',
                  email: '',
                  phone: '',
                  designation: 'Sales Executive',
                  role: 'Sales Executive',
                  department: 'Sales',
                  reportingManager: '',
                  password: '',
                  isActive: true,
                  portalAccess: true
                });
                setModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create User
            </button>
          )
        }
      />

      {/* Add / Edit User Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Account: ${editing.name}` : 'Create Staff / Admin Account'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Email *</label>
              <input type="email" required disabled={Boolean(editing)} className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Designation *</label>
              <input required className={inputCls} placeholder="e.g. Regional Sales Lead" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Access Role *</label>
              <CustomSelect
                searchable={false}
                value={form.role}
                onChange={(val) => setForm({ ...form, role: val })}
                options={assignableRoles}
              />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <CustomSelect
                searchable={false}
                value={form.department}
                onChange={(val) => setForm({ ...form, department: val })}
                options={DEPARTMENTS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Reporting Manager</label>
              <CustomSelect
                placeholder="None (Top-level)"
                value={form.reportingManager}
                onChange={(val) => setForm({ ...form, reportingManager: val })}
                options={[
                  { value: '', label: 'None' },
                  ...users
                    .filter((u) => u.id !== editing?.id)
                    .map((u) => ({ value: u.id, label: `${u.name} (${u.role})` }))
                ]}
              />
            </div>
          </div>

          {!editing && (
            <div>
              <label className={labelCls}>Initial Temporary Password * (user must change on first login)</label>
              <div className="relative">
                <input
                  required
                  minLength={8}
                  type={showPwd ? 'text' : 'password'}
                  className={`${inputCls} pr-10`}
                  placeholder="Min 8 chars, letters + numbers/symbols"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-1 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="rounded accent-[#6255F5]" />
              <span>Account Active</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.portalAccess} onChange={(e) => setForm({ ...form, portalAccess: e.target.checked })} className="rounded accent-[#6255F5]" />
              <span>Allow Web &amp; Mobile Portal Login</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {editing ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Reset Password Modal */}
      <AdminModal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset User Password"
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.email})` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] text-xs flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Password will be bcrypt hashed and user will be forced to change it on next login. Existing sessions are revoked automatically.</span>
          </div>
          <div>
            <label className={labelCls}>New Temporary Password *</label>
            <div className="relative">
              <input
                required
                minLength={8}
                type={showResetPwd ? 'text' : 'password'}
                className={`${inputCls} pr-10`}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
              />
              <button type="button" onClick={() => setShowResetPwd((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]">
                {showResetPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className={labelCls}>Confirm Password *</label>
            <input required minLength={8} type={showResetPwd ? 'text' : 'password'} className={inputCls} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setResetTarget(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={resettingPwd} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
              {resettingPwd ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmationModal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmStatusToggle}
        variant={statusTarget?.isActive ? 'warning' : 'primary'}
        title={statusTarget?.isActive ? 'Disable User Account' : 'Activate User Account'}
        message={
          statusTarget
            ? `Are you sure you want to ${statusTarget.isActive ? 'disable' : 'activate'} login access for "${statusTarget.name}" (${statusTarget.email})?`
            : ''
        }
        confirmLabel={statusTarget?.isActive ? 'Disable Account' : 'Activate Account'}
        loading={togglingStatus}
      />

      <DetailDrawer
        isOpen={Boolean(viewDrawer)}
        onClose={() => setViewDrawer(null)}
        title={viewDrawer?.name || 'User Profile'}
        subtitle={`${viewDrawer?.employeeId || ''} • ${viewDrawer?.designation || ''}`}
      >
        {viewDrawer && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]">
              <div><span className="text-[#64748B] block">Email</span><strong>{viewDrawer.email}</strong></div>
              <div><span className="text-[#64748B] block">Role</span><strong className="text-[#6255F5]">{viewDrawer.role}</strong></div>
              <div><span className="text-[#64748B] block">Designation</span><strong>{viewDrawer.designation}</strong></div>
              <div><span className="text-[#64748B] block">Department</span><strong>{viewDrawer.department}</strong></div>
              <div><span className="text-[#64748B] block">Hierarchy Level</span><strong>Level {viewDrawer.hierarchyLevel}</strong></div>
              <div><span className="text-[#64748B] block">Portal Access</span><strong>{viewDrawer.portalAccess !== false ? 'Enabled' : 'Restricted'}</strong></div>
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => {
                  setViewDrawer(null);
                  navigate(`/admin/permissions/${viewDrawer.id}`);
                }}
                className="w-full py-2.5 rounded-xl bg-[#6255F5] text-white font-semibold"
              >
                Configure Granular Permissions
              </button>
            )}
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

// ==================== /admin/roles ====================
export function RolesMatrixPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [roles, setRoles] = useState([]);
  const [allPerms, setAllPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [saving, setSaving] = useState(false);

  // Custom Role Creation & Deletion
  const [createOpen, setCreateOpen] = useState(false);
  const [newRoleForm, setNewRoleForm] = useState({ name: '', description: '', hierarchyLevel: 6, permissions: [] });
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const load = async () => {
    setLoading(true);
    try {
      const [r, p] = await Promise.all([api.getRbacRoles(), api.getRbacPermissions()]);
      setRoles(r || []);
      setAllPerms(p || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const groupedPerms = useMemo(() => {
    const groups = {};
    allPerms.forEach((p) => {
      if (!groups[p.module]) groups[p.module] = [];
      groups[p.module].push(p);
    });
    return groups;
  }, [allPerms]);

  const handleSaveRole = async () => {
    if (!editingRole || saving) return;
    setSaving(true);
    try {
      await api.updateRbacRole(editingRole.id, { permissions: selectedPerms });
      toast.success(`Updated default permissions for role "${editingRole.name}"`);
      setEditingRole(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update role');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleForm.name.trim() || creating) return;
    setCreating(true);
    try {
      await api.createRbacRole({
        name: newRoleForm.name.trim(),
        description: newRoleForm.description.trim(),
        hierarchyLevel: Number(newRoleForm.hierarchyLevel) || 6,
        permissions: newRoleForm.permissions
      });
      toast.success(`Custom role "${newRoleForm.name.trim()}" created`);
      setCreateOpen(false);
      setNewRoleForm({ name: '', description: '', hierarchyLevel: 6, permissions: [] });
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create role');
    } finally {
      setCreating(false);
    }
  };

  const confirmDeleteRole = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.deleteRbacRole(deleteTarget.id || deleteTarget._id);
      toast.success(`Role "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to delete role');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">Enterprise Role Hierarchy &amp; Defaults</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            System roles and custom RBAC roles with granular module permissions.
          </p>
        </div>
        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => {
              setNewRoleForm({ name: '', description: '', hierarchyLevel: 6, permissions: [] });
              setCreateOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" /> Create Custom Role
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading role matrix...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.id || r.name} className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#6255F5]" />
                    <h3 className="font-heading font-bold text-base">{r.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#242530] text-[10px] font-bold">
                      Level {r.hierarchyLevel || '—'}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-[#A1A4B3] mt-1">{r.description}</p>
                </div>
                {isSuperAdmin && r.name !== 'Super Admin' && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRole(r);
                        setSelectedPerms(r.permissions || []);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold hover:bg-[#6255F5] hover:text-white transition-colors"
                    >
                      Edit Role
                    </button>
                    {!r.isSystemRole && !r.isSystem && !['Super Admin', 'Admin'].includes(r.name) && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        title="Delete Custom Role"
                        className="p-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(r.permissions || []).slice(0, 18).map((p) => (
                  <span key={p} className="px-2 py-0.5 rounded-md bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-mono">
                    {p === '*' ? 'ALL PERMISSIONS (*)' : p}
                  </span>
                ))}
                {(r.permissions || []).length > 18 && (
                  <span className="px-2 py-0.5 rounded-md bg-[#6255F5]/10 text-[#6255F5] text-[10px] font-semibold">
                    +{(r.permissions || []).length - 18} more
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        isOpen={Boolean(editingRole)}
        onClose={() => setEditingRole(null)}
        title={`Edit Role Permissions: ${editingRole?.name || ''}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
            {Object.entries(groupedPerms).map(([mod, list]) => (
              <div key={mod} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] space-y-2">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">{mod}</h4>
                <div className="space-y-1.5">
                  {list.map((p) => {
                    const checked = selectedPerms.includes(p.key);
                    return (
                      <label key={p.key} className="flex items-start gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedPerms((prev) =>
                              checked ? prev.filter((k) => k !== p.key) : [...prev, p.key]
                            )
                          }
                          className="mt-0.5 rounded accent-[#6255F5]"
                        />
                        <span>
                          <span className="font-mono text-[11px] font-semibold block">{p.key}</span>
                          <span className="text-[10px] text-[#64748B]">{p.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingRole(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="button" disabled={saving} onClick={handleSaveRole} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Role Defaults'}
            </button>
          </div>
        </div>
      </AdminModal>

      {/* Create Custom Role Modal */}
      <AdminModal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Custom Role" maxWidth="max-w-3xl">
        <form onSubmit={handleCreateRole} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Role Name *</label>
              <input
                required
                className={inputCls}
                value={newRoleForm.name}
                onChange={(e) => setNewRoleForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Regional Supervisor"
              />
            </div>
            <div>
              <label className={labelCls}>Hierarchy Level</label>
              <input
                type="number"
                min="2"
                max="10"
                className={inputCls}
                value={newRoleForm.hierarchyLevel}
                onChange={(e) => setNewRoleForm((f) => ({ ...f, hierarchyLevel: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-3">
              <label className={labelCls}>Description</label>
              <input
                className={inputCls}
                value={newRoleForm.description}
                onChange={(e) => setNewRoleForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Scope and responsibilities for this custom role"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[45vh] overflow-y-auto pr-1">
            {Object.entries(groupedPerms).map(([mod, list]) => (
              <div key={mod} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] space-y-2">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">{mod}</h4>
                <div className="space-y-1.5">
                  {list.map((p) => {
                    const checked = newRoleForm.permissions.includes(p.key);
                    return (
                      <label key={p.key} className="flex items-start gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setNewRoleForm((prev) => ({
                              ...prev,
                              permissions: checked
                                ? prev.permissions.filter((k) => k !== p.key)
                                : [...prev.permissions, p.key]
                            }))
                          }
                          className="mt-0.5 rounded accent-[#6255F5]"
                        />
                        <span>
                          <span className="font-mono text-[11px] font-semibold block">{p.key}</span>
                          <span className="text-[10px] text-[#64748B]">{p.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={creating} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> {creating ? 'Creating...' : 'Create Role'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteRole}
        loading={deleting}
        variant="danger"
        title="Delete Custom Role"
        message={`Are you sure you want to delete custom role "${deleteTarget?.name}"? System-critical roles cannot be deleted.`}
        confirmText="Delete Role"
      />
    </div>
  );
}

// ==================== /admin/permissions & /admin/permissions/:userId ====================
export function UserAccessConfigPage() {
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, refreshMe } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(paramUserId || '');
  const [allPerms, setAllPerms] = useState([]);
  const [config, setConfig] = useState(null);
  const [granted, setGranted] = useState([]);
  const [denied, setDenied] = useState([]);
  const [portalAccess, setPortalAccess] = useState(true);
  const [tempPerms, setTempPerms] = useState([]);
  const [tempExpires, setTempExpires] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isSuperAdmin = currentUser?.role === 'Super Admin';

  useEffect(() => {
    Promise.all([api.getRbacUsers({ limit: 100 }), api.getRbacPermissions()]).then(([uRes, pList]) => {
      const list = uRes?.data || [];
      setUsers(list);
      setAllPerms(pList || []);
      if (!selectedUserId && list.length > 0) {
        const firstNonSelf = list.find((u) => u.role !== 'Super Admin') || list[0];
        setSelectedUserId(firstNonSelf.id);
      }
      setLoading(false);
    });
  }, []);

  const loadUserAccess = useCallback(async (uid) => {
    if (!uid) return;
    try {
      const data = await api.getUserAccessConfig(uid);
      setConfig(data);
      setGranted(data.grantedOverrides || []);
      setDenied(data.deniedOverrides || []);
      setPortalAccess(data.user?.portalAccess !== false);
      setTempPerms(data.temporaryAccess?.permissions || []);
      setTempExpires(data.temporaryAccess?.expiresAt ? data.temporaryAccess.expiresAt.slice(0, 16) : '');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load user access configuration');
    }
  }, [toast]);

  useEffect(() => {
    if (selectedUserId) loadUserAccess(selectedUserId);
  }, [selectedUserId]);

  const groupedPerms = useMemo(() => {
    const groups = {};
    allPerms.forEach((p) => {
      if (!groups[p.module]) groups[p.module] = [];
      groups[p.module].push(p);
    });
    return groups;
  }, [allPerms]);

  const getPermState = (permKey) => {
    if (denied.includes(permKey)) return 'denied';
    if (granted.includes(permKey)) return 'granted';
    if ((config?.roleDefaults || []).includes('*') || (config?.roleDefaults || []).includes(permKey)) {
      return 'role-default';
    }
    return 'none';
  };

  const cyclePermState = (permKey) => {
    const isRoleDefault =
      (config?.roleDefaults || []).includes('*') || (config?.roleDefaults || []).includes(permKey);
    const current = getPermState(permKey);

    if (isRoleDefault) {
      // Role default -> Denied -> Role default
      if (current === 'denied') {
        setDenied((d) => d.filter((k) => k !== permKey));
      } else {
        setDenied((d) => [...d, permKey]);
        setGranted((g) => g.filter((k) => k !== permKey));
      }
    } else {
      // None -> Granted Override -> None
      if (current === 'granted') {
        setGranted((g) => g.filter((k) => k !== permKey));
      } else {
        setGranted((g) => [...g, permKey]);
        setDenied((d) => d.filter((k) => k !== permKey));
      }
    }
  };

  const handleSave = async () => {
    if (!selectedUserId || saving) return;
    setSaving(true);
    try {
      await api.saveUserAccessConfig(selectedUserId, {
        grantedOverrides: granted,
        deniedOverrides: denied,
        portalAccess,
        temporaryAccess: {
          permissions: tempPerms,
          expiresAt: tempExpires || null
        },
        note
      });
      toast.success('User module permissions saved cleanly.');
      setNote('');
      await loadUserAccess(selectedUserId);
      await refreshMe();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save permissions');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!selectedUserId || saving) return;
    setSaving(true);
    try {
      await api.resetUserAccessDefaults(selectedUserId);
      toast.success('Reset permissions back to role defaults.');
      await loadUserAccess(selectedUserId);
      await refreshMe();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reset permissions');
    } finally {
      setSaving(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className={`${cardCls} p-8 text-center space-y-2`}>
        <Shield className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="font-heading font-bold text-lg">Super Admin Authorization Required</h2>
        <p className="text-xs text-[#64748B]">Only A. Loganathan (Super Admin / MD) can configure granular user permissions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link to="/admin/users" className="inline-flex items-center gap-1 text-xs font-semibold text-[#6255F5] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to User Management
          </Link>
          <h1 className="font-heading font-bold text-2xl">User Access &amp; Permission Configuration</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Configure individual overrides, restrict role defaults, grant timed temporary access, and review permission audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            value={selectedUserId}
            onChange={(val) => {
              setSelectedUserId(val);
              navigate(`/admin/permissions/${val}`, { replace: true });
            }}
            options={users.map((u) => ({ value: u.id, label: `${u.name} — ${u.role}` }))}
            className="min-w-[260px]"
            ariaLabel="Select User"
          />
          <button
            type="button"
            disabled={saving || !config}
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset to Role Defaults
          </button>
          <button
            type="button"
            disabled={saving || !config}
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Permissions'}
          </button>
        </div>
      </div>

      {loading || !config ? (
        <div className="text-xs text-[#64748B] p-6">Loading user permission matrix...</div>
      ) : (
        <div className="space-y-5">
          {/* Selected User Banner & Portal Toggle */}
          <div className={`${cardCls} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4`}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#6255F5]/10 text-[#6255F5] flex items-center justify-center font-heading font-bold">
                {config.user.name?.charAt(0)}
              </div>
              <div>
                <div className="font-heading font-bold text-base">{config.user.name}</div>
                <div className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
                  {config.user.email} · Role: <strong className="text-[#6255F5]">{config.roleName}</strong> · Designation: {config.user.designation}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={portalAccess}
                  onChange={(e) => setPortalAccess(e.target.checked)}
                  className="rounded accent-[#6255F5]"
                />
                <span>Web &amp; Mobile Portal Access Enabled</span>
              </label>
              <input
                type="text"
                placeholder="Reason / audit note..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs"
              />
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs px-1">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500/20 border border-blue-500" /> Role Default</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500/25 border border-emerald-500" /> Granted Override</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-500/25 border border-red-500" /> Explicitly Restricted</span>
          </div>

          {/* Module-by-Module Permission Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Object.entries(groupedPerms).map(([mod, list]) => (
              <div key={mod} className={`${cardCls} p-4 space-y-2.5`}>
                <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5] border-b border-[#E5EAF2] dark:border-[#30313D] pb-2">
                  {mod}
                </h3>
                <div className="space-y-1.5">
                  {list.map((p) => {
                    const state = getPermState(p.key);
                    const stateCls =
                      state === 'granted'
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : state === 'denied'
                        ? 'border-red-300 bg-red-50/70 dark:border-red-500/40 dark:bg-red-500/10'
                        : state === 'role-default'
                        ? 'border-blue-200 bg-blue-50/60 dark:border-blue-500/30 dark:bg-blue-500/10'
                        : 'border-[#E5EAF2] dark:border-[#30313D] opacity-75';
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => config.roleName !== 'Super Admin' && cyclePermState(p.key)}
                        className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 ${stateCls}`}
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-bold truncate">{p.key}</div>
                          <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3] truncate">{p.description}</div>
                        </div>
                        <span className="shrink-0">
                          {state === 'denied' ? (
                            <Ban className="w-4 h-4 text-red-500" />
                          ) : state === 'granted' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : state === 'role-default' ? (
                            <CheckCircle2 className="w-4 h-4 text-blue-500" />
                          ) : (
                            <span className="w-4 h-4 rounded-full border border-slate-300 inline-block" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Temporary Timed Access + Permission History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-center gap-2 font-heading font-bold text-sm">
                <Clock className="w-4 h-4 text-[#FF8A24]" /> Temporary Access Grant (Time-Limited)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Temporary Permission Key</label>
                  <CustomSelect
                    placeholder="Select permission..."
                    value={tempPerms[0] || ''}
                    onChange={(val) => setTempPerms(val ? [val] : [])}
                    options={[{ value: '', label: 'None' }, ...allPerms.map((p) => ({ value: p.key, label: p.key }))]}
                  />
                </div>
                <div>
                  <label className={labelCls}>Expires At</label>
                  <input type="datetime-local" className={inputCls} value={tempExpires} onChange={(e) => setTempExpires(e.target.value)} />
                </div>
              </div>
            </div>

            <div className={`${cardCls} p-5 space-y-3`}>
              <h3 className="font-heading font-bold text-sm">Permission Change History</h3>
              <div className="space-y-2 max-h-44 overflow-y-auto text-xs">
                {(config.permissionHistory || []).length === 0 ? (
                  <p className="text-[#64748B]">No permission overrides recorded yet.</p>
                ) : (
                  config.permissionHistory.map((h, i) => (
                    <div key={h._id || i} className="p-2.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]">
                      <div className="font-semibold">{h.action} — by {h.changedByName}</div>
                      <div className="text-[11px] text-[#64748B]">{h.note} · {formatDate(h.timestamp, true)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
