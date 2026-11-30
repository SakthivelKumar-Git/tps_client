import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  ClipboardCheck,
  KeyRound,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { api } from '../../services/api';
import { useCrmCache } from '../../context/CrmCacheContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { ConfirmationModal, useToast } from '../../components/admin/FeedbackModals';
import { AdminModal, DetailDrawer } from '../../components/admin/AdminModal';
import { formatDate, formatCurrency, formatInputDate, inputCls, labelCls } from '../../utils/crmUtils';
import { validateMobileNumber, validateEmail, extractApiError } from '../../utils/validation';

const ROLES = ['Super Admin', 'Admin', 'Manager', 'Sales Employee', 'Service Technician'];
const DEPARTMENTS = ['Administration', 'Sales', 'Technical Service', 'Operations'];

export function DealersPage() {
  const toast = useToast();
  const [dealers, setDealers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [activeOnly, setActiveOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [historyDrawer, setHistoryDrawer] = useState(null);
  const [form, setForm] = useState({
    dealerCode: '',
    dealerName: '',
    businessName: '',
    company: '',
    commissionRate: 0,
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    city: 'Salem',
    pincode: '',
    gstNumber: '',
    status: 'Active'
  });

  const fetchDealers = useCallback(
    async (pageOverride) => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getDealers({
          page: pageOverride ?? pagination.page,
          limit: pagination.limit,
          search,
          status: activeOnly ? 'Active' : statusFilter,
          company: companyFilter
        });
        setDealers(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load dealers');
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit, search, statusFilter, companyFilter, activeOnly]
  );

  useEffect(() => {
    fetchDealers(1);
  }, [search, statusFilter, companyFilter, activeOnly, pagination.limit]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.dealerName?.trim() || !form.businessName?.trim()) {
      return toast.error('Dealer Name and Business Name are required.');
    }
    const phoneErr = validateMobileNumber(form.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return toast.error(phoneErr);
    const emailErr = validateEmail(form.email, { required: false });
    if (emailErr) return toast.error(emailErr);

    setSaving(true);
    try {
      if (editing) {
        await api.updateDealer(editing.id, form);
        toast.success(`Dealer "${form.businessName}" updated successfully.`);
      } else {
        await api.createDealer(form);
        toast.success(`Dealer "${form.businessName}" added successfully.`);
      }
      setModalOpen(false);
      fetchDealers();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save dealer.'));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'dealerId', label: 'Dealer ID', render: (r) => <span className="font-bold text-[#6255F5] dark:text-[#7185FF]">{r.dealerId}</span> },
    { key: 'dealerCode', label: 'Dealer Code', render: (r) => <span className="font-mono font-semibold">{r.dealerCode || '—'}</span> },
    { key: 'dealerName', label: 'Dealer Name', render: (r) => <span className="font-semibold">{r.dealerName}</span> },
    { key: 'businessName', label: 'Company / Business', render: (r) => r.company || r.businessName },
    { key: 'commissionRate', label: 'Commission', render: (r) => `${Number(r.commissionRate || 0)}%` },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (r) => r.email || '—' },
    { key: 'city', label: 'City' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> }
  ];

  const companiesList = Array.from(new Set(dealers.map((d) => d.company || d.businessName).filter(Boolean)));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-heading font-bold text-2xl">Dealers &amp; Trade Partners</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Manage authorised sub-dealers, dealer codes, commission rates, and lead/service history.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] px-3 py-2 rounded-xl cursor-pointer">
          <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} className="rounded accent-[#6255F5]" />
          <span>Active Dealers Only</span>
        </label>
      </div>

      <DataTable
        title="Dealers"
        columns={columns}
        data={dealers}
        loading={loading}
        error={error}
        onRetry={() => fetchDealers()}
        pagination={pagination}
        onPageChange={(p) => fetchDealers(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        filters={[
          { key: 'status', label: 'Status', options: ['Active', 'Inactive'] },
          { key: 'company', label: 'Company', options: companiesList }
        ]}
        filterValues={{ status: statusFilter, company: companyFilter }}
        onFilterChange={(k, v) => (k === 'status' ? setStatusFilter(v) : setCompanyFilter(v))}
        onClearFilters={() => {
          setStatusFilter('All');
          setCompanyFilter('All');
          setActiveOnly(false);
        }}
        extraRowActions={[
          {
            label: 'Dealer History',
            icon: ClipboardCheck,
            onClick: async (r) => {
              try {
                const hist = await api.getDealerHistory(r.id);
                setHistoryDrawer(hist);
              } catch (err) {
                toast.error(err?.response?.data?.message || 'Unable to load dealer history');
              }
            }
          }
        ]}
        onEdit={(r) => {
          setEditing(r);
          setForm({ ...r, company: r.company || r.businessName || '', dealerCode: r.dealerCode || '', commissionRate: r.commissionRate ?? 0 });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          try {
            await api.deleteDealer(r.id);
            toast.success('Dealer removed');
            fetchDealers();
          } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to delete dealer');
          }
        }}
        exportFilename="tps-dealers"
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm({
                dealerCode: '',
                dealerName: '',
                businessName: '',
                company: '',
                commissionRate: 0,
                contactPerson: '',
                phone: '',
                email: '',
                address: '',
                city: 'Salem',
                pincode: '',
                gstNumber: '',
                status: 'Active'
              });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Dealer
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Dealer ${editing.dealerId}` : 'Add New Dealer'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Dealer Name *</label><input required className={inputCls} value={form.dealerName} onChange={(e) => setForm({ ...form, dealerName: e.target.value })} /></div>
            <div><label className={labelCls}>Dealer Code</label><input className={inputCls} value={form.dealerCode || ''} onChange={(e) => setForm({ ...form, dealerCode: e.target.value.toUpperCase() })} placeholder="e.g. DLR-SLM-01" /></div>
            <div><label className={labelCls}>Company / Business Name *</label><input required className={inputCls} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value, company: e.target.value })} /></div>
            <div><label className={labelCls}>Commission Rate (%)</label><input type="number" step="0.1" min="0" max="100" className={inputCls} value={form.commissionRate ?? 0} onChange={(e) => setForm({ ...form, commissionRate: e.target.value })} /></div>
            <div><label className={labelCls}>Contact Person</label><input className={inputCls} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
            <div><label className={labelCls}>Phone *</label><input required className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>City</label><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div><label className={labelCls}>GST Number</label><input className={inputCls} value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect
                searchable={false}
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val })}
                options={['Active', 'Inactive']}
              />
            </div>
          </div>
          <div><label className={labelCls}>Address</label><textarea rows={2} className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Dealer
            </button>
          </div>
        </form>
      </AdminModal>

      <DetailDrawer
        isOpen={Boolean(historyDrawer)}
        onClose={() => setHistoryDrawer(null)}
        title={historyDrawer?.dealer?.businessName || historyDrawer?.dealer?.dealerName || 'Dealer History'}
        subtitle={`${historyDrawer?.dealer?.dealerCode || historyDrawer?.dealer?.dealerId || ''} · Commission ${historyDrawer?.dealer?.commissionRate || 0}%`}
      >
        {historyDrawer && (
          <div className="space-y-4 text-xs">
            <div>
              <h3 className="font-bold text-sm mb-2">Linked Leads ({historyDrawer.leads?.length || 0})</h3>
              <div className="space-y-2">
                {(historyDrawer.leads || []).map((l) => (
                  <div key={l.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex justify-between">
                    <div><strong className="text-[#6255F5]">{l.leadId}</strong> · {l.customerName} ({l.phone})</div>
                    <StatusBadge status={l.status} />
                  </div>
                ))}
                {(historyDrawer.leads || []).length === 0 && <p className="text-[#64748B]">No leads attributed yet.</p>}
              </div>
            </div>
            <div>
              <h3 className="font-bold text-sm mb-2">Linked Service Enquiries ({historyDrawer.serviceEnquiries?.length || 0})</h3>
              <div className="space-y-2">
                {(historyDrawer.serviceEnquiries || []).map((s) => (
                  <div key={s.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex justify-between">
                    <div><strong className="text-[#6255F5]">{s.enquiryId}</strong> · {s.customerName} ({s.serviceType})</div>
                    <StatusBadge status={s.status} />
                  </div>
                ))}
                {(historyDrawer.serviceEnquiries || []).length === 0 && <p className="text-[#64748B]">No service enquiries attributed yet.</p>}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export function EmployeesPage() {
  const toast = useToast();
  const crmCache = useCrmCache();
  const initialCache = crmCache?.cacheRef?.current?.['employees:default'];
  const [employees, setEmployees] = useState(() => initialCache?.data || []);
  const [pagination, setPagination] = useState(() => initialCache?.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(() => !initialCache?.data);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ role: 'All', department: 'All', status: 'All' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showCreatePwd, setShowCreatePwd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    username: '',
    phone: '',
    email: '',
    role: 'Service Technician',
    department: 'Technical Service',
    serviceArea: 'Salem City',
    salary: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'Active',
    portalPassword: ''
  });

  const [taskDrawer, setTaskDrawer] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [resettingPwd, setResettingPwd] = useState(false);

  const fetchEmployees = useCallback(
    async (pageOverride, silent = false) => {
      const targetPage = pageOverride ?? pagination.page;
      const isDefaultQuery =
        targetPage === 1 &&
        pagination.limit === 15 &&
        !search &&
        filters.role === 'All' &&
        filters.department === 'All' &&
        filters.status === 'All' &&
        sortBy === 'createdAt' &&
        sortOrder === 'desc';
      const cacheKey = `employees:${targetPage}:${pagination.limit}:${search}:${filters.role}:${filters.department}:${filters.status}:${sortBy}:${sortOrder}`;
      const cached = crmCache?.cacheRef?.current?.[cacheKey] || (isDefaultQuery ? crmCache?.cacheRef?.current?.['employees:default'] : null);
      if (cached?.data && !silent) {
        setEmployees(cached.data);
        if (cached.pagination) setPagination(cached.pagination);
        setLoading(false);
      } else if (!silent) {
        setLoading(true);
      }
      setError('');
      try {
        const res = await api.getEmployees({
          page: targetPage,
          limit: pagination.limit,
          search,
          role: filters.role,
          department: filters.department,
          status: filters.status,
          sortBy,
          sortOrder
        });
        const list = res.data || [];
        setEmployees(list);
        if (res.pagination) setPagination(res.pagination);
        if (crmCache?.cacheRef?.current) {
          const entry = { data: list, pagination: res.pagination, fetchedAt: Date.now() };
          crmCache.cacheRef.current[cacheKey] = entry;
          if (isDefaultQuery) crmCache.cacheRef.current['employees:default'] = entry;
        }
      } catch (err) {
        if (!cached?.data) {
          setError(err?.response?.data?.message || 'Failed to load employees');
        }
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit, search, filters, sortBy, sortOrder, crmCache]
  );

  useEffect(() => {
    fetchEmployees(1);
  }, [search, filters, pagination.limit, sortBy, sortOrder]);

  const handleSortChange = (colKey) => {
    if (sortBy === colKey) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortOrder('asc');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!form.name?.trim()) {
      return toast.error('Employee name is required.');
    }
    const phoneErr = validateMobileNumber(form.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return toast.error(phoneErr);
    const emailErr = validateEmail(form.email, { required: false });
    if (emailErr) return toast.error(emailErr);

    const salaryVal = form.salary === '' ? 0 : Number(form.salary);
    if (Number.isNaN(salaryVal) || salaryVal < 0) {
      toast.error('Salary must be a valid non-negative amount.');
      return;
    }

    if (!editing && form.portalPassword && form.portalPassword.length < 8) {
      toast.error('Portal password must be at least 8 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        phone: form.phone.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        department: form.department,
        serviceArea: form.serviceArea.trim(),
        salary: salaryVal,
        joiningDate: form.joiningDate,
        status: form.status
      };
      if (!editing && form.portalPassword) {
        payload.portalPassword = form.portalPassword;
      }

      if (editing) {
        await api.updateEmployee(editing.id, payload);
        toast.success(`Employee "${payload.name}" updated`);
      } else {
        await api.createEmployee(payload);
        toast.success(`Employee "${payload.name}" added`);
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save employee');
    } finally {
      setSaving(false);
    }
  };

  const openTasks = async (emp) => {
    try {
      const data = await api.getEmployeeTasks(emp.id);
      setTaskDrawer(data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load employee profile');
    }
  };

  const handleConfirmStatusToggle = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === 'Active' ? 'Inactive' : 'Active';
    setStatusUpdating(true);
    try {
      await api.toggleEmployeeStatus(statusTarget.id, nextStatus);
      toast.success(`${statusTarget.name} marked as ${nextStatus}`);
      setStatusTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update employee status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetTarget || resettingPwd) return;

    if (resetPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(resetPassword)) {
      toast.error('Password must include letters and at least one number or symbol.');
      return;
    }
    if (resetPassword !== resetConfirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setResettingPwd(true);
    try {
      const res = await api.resetEmployeePassword(resetTarget.id, resetPassword);
      toast.success(res.message || `Password reset securely for ${resetTarget.name}`);
      setResetTarget(null);
      setResetPassword('');
      setResetConfirmPassword('');
      fetchEmployees();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setResettingPwd(false);
    }
  };

  // Enterprise Employee Columns — strictly zero passwords exposed
  const columns = [
    {
      key: 'slNo',
      label: 'SL.NO',
      render: (_, idx) => (
        <span className="font-semibold text-[#64748B] dark:text-[#A1A4B3]">
          {((pagination.page || 1) - 1) * (pagination.limit || 15) + idx + 1}
        </span>
      )
    },
    {
      key: 'employeeId',
      label: 'Employee ID',
      sortable: true,
      render: (r) => <span className="font-bold text-[#6255F5] dark:text-[#7185FF]">{r.employeeId}</span>
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-semibold text-[#172B45] dark:text-[#F5F6FA]">{r.name}</div>
          {r.department && <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{r.department}</div>}
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email / Username',
      render: (r) => (
        <div className="max-w-[200px]">
          <div className="truncate font-medium">{r.email || '—'}</div>
          {r.username && r.username !== r.email && (
            <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] truncate">@{r.username}</div>
          )}
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#6255F5]/10 text-[#6255F5] dark:bg-[#7185FF]/15 dark:text-[#7185FF]">
          {r.role}
        </span>
      )
    },
    { key: 'phone', label: 'Phone' },
    {
      key: 'salary',
      label: 'Salary',
      sortable: true,
      render: (r) => <span className="font-semibold">{formatCurrency(r.salary || 0)}</span>
    },
    {
      key: 'joiningDate',
      label: 'Date of Joining',
      sortable: true,
      render: (r) => formatDate(r.joiningDate)
    },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Employees &amp; Technicians</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage staff profiles, roles, salaries, service assignments, status toggles, and secure password resets.
        </p>
      </div>

      <DataTable
        title="Employee Directory"
        columns={columns}
        data={employees}
        loading={loading}
        error={error}
        onRetry={() => fetchEmployees()}
        pagination={pagination}
        onPageChange={(p) => fetchEmployees(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search ID, name, email, username, phone..."
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        filters={[
          { key: 'role', label: 'Role', options: ROLES },
          { key: 'department', label: 'Dept', options: DEPARTMENTS },
          { key: 'status', label: 'Status', options: ['Active', 'On Leave', 'Inactive'] }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ role: 'All', department: 'All', status: 'All' })}
        onView={openTasks}
        onEdit={(r) => {
          setEditing(r);
          setForm({
            name: r.name || '',
            username: r.username || '',
            phone: r.phone || '',
            email: r.email || '',
            role: r.role || 'Service Technician',
            department: r.department || 'Technical Service',
            serviceArea: r.serviceArea || 'Salem City',
            salary: r.salary ?? 0,
            joiningDate: formatInputDate(r.joiningDate),
            status: r.status || 'Active',
            portalPassword: ''
          });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          try {
            await api.deleteEmployee(r.id);
            toast.success(`Employee "${r.name}" deleted`);
            fetchEmployees();
          } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to delete employee');
          }
        }}
        extraRowActions={[
          { label: 'View Tasks & Performance', icon: ClipboardCheck, onClick: openTasks },
          {
            label: 'Activate / Deactivate',
            icon: UserCheck,
            onClick: (r) => setStatusTarget(r)
          },
          {
            label: 'Reset Password',
            icon: KeyRound,
            onClick: (r) => {
              setResetTarget(r);
              setResetPassword('');
              setResetConfirmPassword('');
              setShowResetPwd(false);
            }
          }
        ]}
        exportFilename="tps-employees"
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowCreatePwd(false);
              setForm({
                name: '',
                username: '',
                phone: '',
                email: '',
                role: 'Service Technician',
                department: 'Technical Service',
                serviceArea: 'Salem City',
                salary: '',
                joiningDate: new Date().toISOString().split('T')[0],
                status: 'Active',
                portalPassword: ''
              });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        }
      />

      {/* Add / Edit Employee Modal (never displays existing passwords) */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name} (${editing.employeeId})` : 'Add Employee / Technician'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Phone *</label>
              <input required className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Username</label>
              <input className={inputCls} placeholder="Auto-generated if blank" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Role</label>
              <CustomSelect searchable={false} value={form.role} onChange={(val) => setForm({ ...form, role: val })} options={ROLES} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <CustomSelect searchable={false} value={form.department} onChange={(val) => setForm({ ...form, department: val })} options={DEPARTMENTS} />
            </div>
            <div>
              <label className={labelCls}>Monthly Salary (INR)</label>
              <input type="number" min="0" step="100" className={inputCls} placeholder="e.g. 20000" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Date of Joining</label>
              <input type="date" className={inputCls} value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Service Area</label>
              <input className={inputCls} value={form.serviceArea} onChange={(e) => setForm({ ...form, serviceArea: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect searchable={false} value={form.status} onChange={(val) => setForm({ ...form, status: val })} options={['Active', 'On Leave', 'Inactive']} />
            </div>
          </div>

          {!editing && (
            <div className="pt-1 border-t border-[#E5EAF2] dark:border-[#30313D]">
              <label className={labelCls}>Initial Portal Password (Optional — min 8 chars, hashed securely)</label>
              <div className="relative">
                <input
                  type={showCreatePwd ? 'text' : 'password'}
                  minLength={8}
                  placeholder="Leave blank if employee has no CRM portal login yet"
                  className={`${inputCls} pr-10`}
                  value={form.portalPassword}
                  onChange={(e) => setForm({ ...form, portalPassword: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowCreatePwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#6255F5]"
                  aria-label={showCreatePwd ? 'Hide password' : 'Show password'}
                >
                  {showCreatePwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Employee
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Admin Secure Password Reset Modal */}
      <AdminModal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Employee Password"
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.employeeId})` : ''}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] text-xs flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Passwords are encrypted using bcrypt before storage and can never be viewed in plain text. Minimum 8 characters with letters and a number or symbol.
            </span>
          </div>

          <div>
            <label className={labelCls}>New Password *</label>
            <div className="relative">
              <input
                required
                minLength={8}
                type={showResetPwd ? 'text' : 'password'}
                className={`${inputCls} pr-10`}
                placeholder="Enter new strong password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowResetPwd((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-label="Toggle visibility"
              >
                {showResetPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelCls}>Confirm New Password *</label>
            <input
              required
              minLength={8}
              type={showResetPwd ? 'text' : 'password'}
              className={inputCls}
              placeholder="Re-enter new password"
              value={resetConfirmPassword}
              onChange={(e) => setResetConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setResetTarget(null)} className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={resettingPwd} className="px-5 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
              {resettingPwd && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Reset Password
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Activate / Deactivate Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleConfirmStatusToggle}
        variant={statusTarget?.status === 'Active' ? 'warning' : 'primary'}
        title={statusTarget?.status === 'Active' ? 'Deactivate Employee' : 'Activate Employee'}
        message={
          statusTarget
            ? `Are you sure you want to mark "${statusTarget.name}" (${statusTarget.employeeId}) as ${
                statusTarget.status === 'Active' ? 'Inactive' : 'Active'
              }?`
            : ''
        }
        confirmLabel={statusTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        loading={statusUpdating}
      />

      {/* Employee View / Tasks & Performance Drawer */}
      <DetailDrawer
        isOpen={Boolean(taskDrawer)}
        onClose={() => setTaskDrawer(null)}
        title={taskDrawer?.employee?.name || 'Employee Profile'}
        subtitle={`${taskDrawer?.employee?.employeeId || ''} • ${taskDrawer?.employee?.role || ''}`}
      >
        {taskDrawer && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC]/60 dark:bg-[#242530]/60">
              <div><div className="text-[#64748B]">Department</div><div className="font-semibold">{taskDrawer.employee.department}</div></div>
              <div><div className="text-[#64748B]">Service Area</div><div className="font-semibold">{taskDrawer.employee.serviceArea}</div></div>
              <div><div className="text-[#64748B]">Monthly Salary</div><div className="font-semibold">{formatCurrency(taskDrawer.employee.salary || 0)}</div></div>
              <div><div className="text-[#64748B]">Date of Joining</div><div className="font-semibold">{formatDate(taskDrawer.employee.joiningDate)}</div></div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Assigned Leads</div><div className="font-bold text-lg">{taskDrawer.stats.assignedLeads}</div></div>
              <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Active Bookings</div><div className="font-bold text-lg">{taskDrawer.stats.activeBookings}</div></div>
              <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Completed Jobs</div><div className="font-bold text-lg text-emerald-600">{taskDrawer.stats.completedServices}</div></div>
              <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] col-span-2 sm:col-span-3">
                <div className="text-[#64748B]">Service Revenue Completed</div>
                <div className="font-bold text-xl text-[#6255F5] dark:text-[#7185FF]">{formatCurrency(taskDrawer.stats.revenueGenerated)}</div>
              </div>
            </div>

            <div>
              <h4 className="font-heading font-bold text-sm mb-2">Assigned Service Bookings ({taskDrawer.bookings.length})</h4>
              <div className="space-y-2">
                {taskDrawer.bookings.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] flex justify-between items-center">
                    <div>
                      <div className="font-bold">{b.bookingId} — {b.customerName}</div>
                      <div className="text-[#64748B]">{b.serviceType} · {formatDate(b.appointmentDate)}</div>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
                {taskDrawer.bookings.length === 0 && <p className="text-[#64748B]">No bookings assigned.</p>}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
