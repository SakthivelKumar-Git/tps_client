import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, inputCls, labelCls } from '../../utils/crmUtils';
import { validateMobileNumber, validateEmail, extractApiError } from '../../utils/validation';

const CUSTOMER_TYPES = ['Residential', 'Commercial', 'Industrial', 'Builder', 'Institutional'];

const EMPTY_FORM = {
  name: '',
  phone: '',
  altPhone: '',
  email: '',
  address: '',
  city: 'Salem',
  pincode: '',
  customerType: 'Residential',
  gstNumber: '',
  status: 'Active'
};

export default function CustomersPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ customerType: 'All', status: 'All' });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomers = async (pageOverride) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getCustomers({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        customerType: filters.customerType,
        status: filters.status,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder
      });
      setCustomers(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(1);
  }, [search, filters, sort, pagination.limit]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name || '',
      phone: c.phone || '',
      altPhone: c.altPhone || '',
      email: c.email || '',
      address: c.address || '',
      city: c.city || 'Salem',
      pincode: c.pincode || '',
      customerType: c.customerType || 'Residential',
      gstNumber: c.gstNumber || '',
      status: c.status || 'Active'
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.name.trim()) {
      return setFormError('Customer / Business name is required.');
    }
    const phoneErr = validateMobileNumber(form.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return setFormError(phoneErr);
    if (form.altPhone && form.altPhone.trim()) {
      const altErr = validateMobileNumber(form.altPhone, { required: false, label: 'alternative mobile number' });
      if (altErr) return setFormError(altErr);
    }
    const emailErr = validateEmail(form.email, { required: false });
    if (emailErr) return setFormError(emailErr);

    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await api.updateCustomer(editing.id, form);
        toast.success('Customer updated successfully.');
      } else {
        await api.createCustomer(form);
        toast.success('Customer created successfully.');
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save customer.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'customerId',
      label: 'Customer ID',
      sortable: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => navigate(`${window.location.pathname.startsWith('/employee') ? '/employee' : '/admin'}/customers/${r.id}`)}
          className="font-bold text-[#6255F5] dark:text-[#7185FF] hover:underline whitespace-nowrap"
        >
          {r.customerId}
        </button>
      )
    },
    {
      key: 'name',
      label: 'Customer Name',
      sortable: true,
      render: (r) => <span className="font-semibold">{r.name}</span>
    },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (r) => r.email || '—' },
    { key: 'city', label: 'City', sortable: true },
    { key: 'customerType', label: 'Customer Type', sortable: true },
    {
      key: 'totalProducts',
      label: 'Total Products',
      render: (r) => <span className="font-semibold">{r.totalProducts ?? (r.ownedProducts?.length || 0)}</span>
    },
    {
      key: 'totalServices',
      label: 'Total Services',
      render: (r) => <span className="font-semibold">{r.totalServices ?? 0}</span>
    },
    {
      key: 'lastServiceDate',
      label: 'Last Service Date',
      render: (r) => formatDate(r.lastServiceDate),
      exportValue: (r) => formatDate(r.lastServiceDate)
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
          Customer Management
        </h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Centralized client directory with installed pump equipment, service history, warranties, and AMC contracts.
        </p>
      </div>

      <DataTable
        title="Customers"
        columns={columns}
        data={customers}
        loading={loading}
        error={error}
        onRetry={() => fetchCustomers()}
        pagination={pagination}
        onPageChange={(p) => fetchCustomers(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer ID, name, phone, email, city..."
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSortChange={(col) =>
          setSort((s) => ({
            sortBy: col,
            sortOrder: s.sortBy === col && s.sortOrder === 'desc' ? 'asc' : 'desc'
          }))
        }
        filters={[
          { key: 'customerType', label: 'Type', options: CUSTOMER_TYPES },
          { key: 'status', label: 'Status', options: ['Active', 'Inactive'] }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ customerType: 'All', status: 'All' })}
        onView={(r) => navigate(`${window.location.pathname.startsWith('/employee') ? '/employee' : '/admin'}/customers/${r.id}`)}
        onEdit={openEdit}
        onDelete={async (r) => {
          try {
            await api.deleteCustomer(r.id);
            toast.success(`Customer "${r.name}" deleted`);
            fetchCustomers();
          } catch (err) {
            toast.error(err?.response?.data?.message || 'Cannot delete customer');
          }
        }}
        exportFilename="tps-customers"
        primaryAction={
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5346e0] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        }
      />

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Customer ${editing.customerId}` : 'Add New Customer'}
        subtitle="Phone and email uniqueness checks prevent duplicate customer records"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs border border-red-200 dark:border-red-500/30">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Customer / Business Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mobile Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Alternative Phone</label>
              <input
                type="tel"
                value={form.altPhone}
                onChange={(e) => setForm({ ...form, altPhone: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Customer Type</label>
              <CustomSelect
                searchable={false}
                value={form.customerType}
                onChange={(val) => setForm({ ...form, customerType: val })}
                options={CUSTOMER_TYPES}
              />
            </div>
            <div>
              <label className={labelCls}>City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>PIN Code</label>
              <input
                type="text"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className={inputCls}
              />
            </div>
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

          <div>
            <label className={labelCls}>Service / Billing Address</label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5346e0] text-white text-xs font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving...' : editing ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
