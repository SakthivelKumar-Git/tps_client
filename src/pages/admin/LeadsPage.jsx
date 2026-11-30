import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, UserPlus, BellRing, MessageSquarePlus } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, formatCurrency, inputCls, labelCls } from '../../utils/crmUtils';
import { validateMobileNumber, validateEmail, extractApiError } from '../../utils/validation';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Interested', 'Quotation', 'Quotation Sent', 'Negotiation', 'Won', 'Converted', 'Lost', 'Cancelled'];
const LEAD_SOURCES = ['Website', 'WhatsApp', 'Phone Call', 'Walk-in', 'Referral', 'Dealer', 'IndiaMART', 'Direct'];
const ENQUIRY_TYPES = ['Product Enquiry', 'Project Consultation', 'Quotation Request', 'Dealer Enquiry', 'General'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const REFERRAL_TYPES = ['None', 'Customer', 'Dealer', 'Employee', 'Website', 'Other'];

const EMPTY_FORM = {
  customerId: '',
  customerName: '',
  phone: '',
  email: '',
  company: '',
  address: '',
  city: 'Salem',
  referralType: 'None',
  referralName: '',
  referralMobile: '',
  enquiryType: 'Product Enquiry',
  brand: '',
  category: '',
  subcategory: '',
  product: '',
  dealer: '',
  inquiryDate: new Date().toISOString().split('T')[0],
  leadSource: 'Phone Call',
  assignedEmployee: '',
  priority: 'Medium',
  status: 'New',
  estimatedValue: '',
  expectedCloseDate: '',
  subject: '',
  message: '',
  notes: ''
};

export default function LeadsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || 'All',
    brand: 'All',
    source: 'All'
  });
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });

  const [dropdowns, setDropdowns] = useState({ brands: [], products: [], productCategories: [], subcategories: [], dealers: [], employees: [] });
  const [matchedCustomer, setMatchedCustomer] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submissionToken, setSubmissionToken] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  // Follow-up quick modal
  const [followUpTarget, setFollowUpTarget] = useState(null);
  const [followUpForm, setFollowUpForm] = useState({
    followUpDate: new Date().toISOString().split('T')[0],
    followUpTime: '11:00 AM',
    followUpType: 'Call',
    notes: ''
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchLeads = async (pageOverride) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getLeads({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        status: filters.status,
        brand: filters.brand,
        source: filters.source,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder
      });
      setLeads(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const st = searchParams.get('status') || 'All';
    setFilters((prev) => (prev.status === st ? prev : { ...prev, status: st }));
  }, [searchParams]);

  useEffect(() => {
    fetchLeads(1);
  }, [search, filters, dateRange, sort, pagination.limit]);

  const openCreate = () => {
    setEditingLead(null);
    setMatchedCustomer(null);
    setFormError('');
    setSubmissionToken(`lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setForm({
      ...EMPTY_FORM,
      inquiryDate: new Date().toISOString().split('T')[0],
      brand: dropdowns.brands?.[0]?.name || 'GRUNDFOS',
      category: dropdowns.productCategories?.[0]?.name || 'Grundfos'
    });
    setModalOpen(true);
  };

  const handlePhoneChange = async (val) => {
    setForm((prev) => ({ ...prev, phone: val }));
    const digits = String(val || '').replace(/\D/g, '');
    if (digits.length >= 10) {
      try {
        const res = await api.lookupCustomerByPhone(val);
        if (res?.found && res.data) {
          setMatchedCustomer(res.data);
        } else {
          setMatchedCustomer(null);
        }
      } catch {
        // ignore transient lookup error
      }
    } else {
      setMatchedCustomer(null);
    }
  };

  const applyMatchedCustomer = () => {
    if (!matchedCustomer) return;
    setForm((prev) => ({
      ...prev,
      customerId: matchedCustomer.id || matchedCustomer._id || '',
      customerName: matchedCustomer.name || prev.customerName,
      email: matchedCustomer.email || prev.email,
      company: matchedCustomer.company || prev.company,
      address: matchedCustomer.address || prev.address,
      city: matchedCustomer.city || prev.city,
      referralType: matchedCustomer.referralType || prev.referralType,
      referralName: matchedCustomer.referralName || prev.referralName,
      referralMobile: matchedCustomer.referralMobile || prev.referralMobile
    }));
    toast.success(`Linked existing customer ${matchedCustomer.customerId}`);
  };

  const openEdit = (lead) => {
    setEditingLead(lead);
    setMatchedCustomer(null);
    setFormError('');
    setForm({
      customerId: lead.convertedCustomer || '',
      customerName: lead.customerName || '',
      phone: lead.phone || '',
      email: lead.email || '',
      company: lead.company || '',
      address: lead.address || '',
      city: lead.city || 'Salem',
      referralType: lead.referralType || 'None',
      referralName: lead.referralName || '',
      referralMobile: lead.referralMobile || '',
      enquiryType: lead.enquiryType || 'Product Enquiry',
      brand: lead.brand || '',
      category: lead.category || '',
      subcategory: lead.subcategory || '',
      product: lead.product || '',
      dealer: lead.dealer || '',
      inquiryDate: lead.inquiryDate ? new Date(lead.inquiryDate).toISOString().split('T')[0] : '',
      leadSource: lead.leadSource || 'Website',
      assignedEmployee: lead.assignedEmployee || '',
      priority: lead.priority || 'Medium',
      status: lead.status || 'New',
      estimatedValue: lead.estimatedValue || '',
      expectedCloseDate: lead.expectedCloseDate ? new Date(lead.expectedCloseDate).toISOString().split('T')[0] : '',
      subject: lead.subject || '',
      message: lead.message || '',
      notes: lead.notes || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!form.customerName?.trim()) {
      return setFormError('Customer name is required.');
    }
    const phoneErr = validateMobileNumber(form.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return setFormError(phoneErr);
    const emailErr = validateEmail(form.email, { required: false });
    if (emailErr) return setFormError(emailErr);

    setFormError('');
    setSaving(true);
    try {
      if (editingLead) {
        await api.updateLead(editingLead.id || editingLead._id, form);
        toast.success('Lead updated successfully.');
      } else {
        await api.createLead({ ...form, submissionToken });
        toast.success('Lead created successfully.');
      }
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save lead.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (lead, newStatus) => {
    try {
      await api.updateLead(lead.id, { status: newStatus });
      toast.success(`Lead ${lead.leadId} marked as ${newStatus}`);
      fetchLeads();
    } catch {
      toast.error('Failed to update lead status');
    }
  };

  const handleConvert = async (lead) => {
    try {
      const res = await api.convertLead(lead.id);
      toast.success(res.message || 'Lead converted to customer!');
      fetchLeads();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to convert lead');
    }
  };

  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpTarget || savingFollowUp) return;
    setSavingFollowUp(true);
    try {
      await api.createFollowUp({
        category: 'Lead Follow-up',
        relatedModel: 'Lead',
        relatedId: followUpTarget.id,
        relatedRef: followUpTarget.leadId,
        customerName: followUpTarget.customerName,
        phone: followUpTarget.phone,
        assignedEmployee: followUpTarget.assignedEmployee || undefined,
        assignedEmployeeName: followUpTarget.assignedEmployeeName || '',
        ...followUpForm
      });
      setFollowUpTarget(null);
      toast.success('Follow-up scheduled successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create follow-up');
    } finally {
      setSavingFollowUp(false);
    }
  };

  const columns = [
    {
      key: 'leadId',
      label: 'Lead ID',
      sortable: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => navigate(`${window.location.pathname.startsWith('/employee') ? '/employee' : '/admin'}/leads/${r.id}`)}
          className="font-bold text-[#6255F5] dark:text-[#7185FF] hover:underline whitespace-nowrap"
        >
          {r.leadId}
        </button>
      )
    },
    {
      key: 'customerName',
      label: 'Customer Name',
      sortable: true,
      render: (r) => <span className="font-semibold">{r.customerName}</span>
    },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (r) => r.email || '—' },
    { key: 'enquiryType', label: 'Enquiry Type' },
    { key: 'brand', label: 'Brand' },
    {
      key: 'product',
      label: 'Product',
      render: (r) => <span className="line-clamp-1 max-w-[180px]">{r.product || r.category || '—'}</span>
    },
    { key: 'leadSource', label: 'Source' },
    {
      key: 'assignedEmployeeName',
      label: 'Assigned Employee',
      render: (r) => r.assignedEmployeeName || 'Unassigned'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      sortable: true,
      render: (r) => <span className="whitespace-nowrap">{formatDate(r.createdAt)}</span>,
      exportValue: (r) => formatDate(r.createdAt)
    }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
            Lead Management
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Track website enquiries, assign sales engineers, schedule follow-ups, and convert leads to customers.
          </p>
        </div>
      </div>

      <DataTable
        title="Leads"
        columns={columns}
        data={leads}
        loading={loading}
        error={error}
        onRetry={() => fetchLeads()}
        pagination={pagination}
        onPageChange={(p) => fetchLeads(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search lead ID, customer, phone, brand, product..."
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSortChange={(col) =>
          setSort((s) => ({
            sortBy: col,
            sortOrder: s.sortBy === col && s.sortOrder === 'desc' ? 'asc' : 'desc'
          }))
        }
        filters={[
          { key: 'status', label: 'Status', options: LEAD_STATUSES },
          { key: 'brand', label: 'Brand', options: (dropdowns.brands || []).map((b) => b.name) },
          { key: 'source', label: 'Source', options: LEAD_SOURCES }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => {
          setFilters({ status: 'All', brand: 'All', source: 'All' });
          setDateRange({ startDate: '', endDate: '' });
        }}
        showDateRange
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onView={(r) => navigate(`${window.location.pathname.startsWith('/employee') ? '/employee' : '/admin'}/leads/${r.id}`)}
        onEdit={openEdit}
        onDelete={async (r) => {
          await api.deleteLead(r.id);
          fetchLeads();
        }}
        statusOptions={LEAD_STATUSES}
        onStatusChange={handleStatusChange}
        extraRowActions={[
          {
            label: 'Schedule Follow-up',
            icon: BellRing,
            onClick: (r) => setFollowUpTarget(r)
          },
          {
            label: 'Convert to Customer',
            icon: UserPlus,
            onClick: handleConvert
          }
        ]}
        exportFilename="tps-leads"
        primaryAction={
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5346e0] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        }
      />

      {/* Add / Edit Lead Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLead ? `Edit Lead ${editingLead.leadId}` : 'Add New Sales Lead'}
        subtitle="Capture customer enquiry details and assign a sales representative"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs border border-red-200 dark:border-red-500/30">
              {formError}
            </div>
          )}
          {matchedCustomer && !editingLead && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-emerald-800 dark:text-emerald-200">
                Existing customer found: <strong>{matchedCustomer.customerId} — {matchedCustomer.name}</strong>
                {matchedCustomer.company ? ` (${matchedCustomer.company})` : ''} · {matchedCustomer.city}
              </div>
              <button
                type="button"
                onClick={applyMatchedCustomer}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0"
              >
                Select &amp; Auto-Fill Customer
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Phone Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="10-digit mobile searches existing customers"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Customer Name *</label>
              <input
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Company / Organization</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputCls}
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
              <label className={labelCls}>Referral Type</label>
              <CustomSelect
                searchable={false}
                value={form.referralType}
                onChange={(val) => setForm({ ...form, referralType: val })}
                options={REFERRAL_TYPES}
              />
            </div>
            <div>
              <label className={labelCls}>Referral Name</label>
              <input
                type="text"
                value={form.referralName}
                onChange={(e) => setForm({ ...form, referralName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Referral Mobile Number</label>
              <input
                type="tel"
                value={form.referralMobile}
                onChange={(e) => setForm({ ...form, referralMobile: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Dealer</label>
              <CustomSelect
                clearable
                placeholder="Direct / No Dealer"
                value={form.dealer}
                onChange={(val) => setForm({ ...form, dealer: val })}
                options={[{ value: '', label: 'Direct / No Dealer' }, ...(dropdowns.dealers || []).map((d) => ({ value: d.id, label: `${d.businessName || d.dealerName}${d.dealerCode ? ` (${d.dealerCode})` : ''}` }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Inquiry Date</label>
              <input
                type="date"
                value={form.inquiryDate}
                onChange={(e) => setForm({ ...form, inquiryDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Priority</label>
              <CustomSelect
                searchable={false}
                value={form.priority}
                onChange={(val) => setForm({ ...form, priority: val })}
                options={PRIORITIES}
              />
            </div>
            <div>
              <label className={labelCls}>Subcategory</label>
              <CustomSelect
                clearable
                placeholder="Select Subcategory"
                value={form.subcategory}
                onChange={(val) => setForm({ ...form, subcategory: val })}
                options={[
                  { value: '', label: 'Select Subcategory' },
                  ...(dropdowns.subcategories || [])
                    .filter((s) => !form.category || s.categoryName?.toLowerCase() === form.category?.toLowerCase())
                    .map((s) => ({ value: s.name, label: `${s.name} (${s.categoryName})` }))
                ]}
              />
            </div>
            <div>
              <label className={labelCls}>Expected Close Date</label>
              <input
                type="date"
                value={form.expectedCloseDate}
                onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Enquiry Type</label>
              <CustomSelect
                searchable={false}
                value={form.enquiryType}
                onChange={(val) => setForm({ ...form, enquiryType: val })}
                options={ENQUIRY_TYPES}
              />
            </div>
            <div>
              <label className={labelCls}>Lead Source</label>
              <CustomSelect
                searchable={false}
                value={form.leadSource}
                onChange={(val) => setForm({ ...form, leadSource: val })}
                options={LEAD_SOURCES}
              />
            </div>
            <div>
              <label className={labelCls}>Brand</label>
              <CustomSelect
                clearable
                placeholder="Select Brand"
                value={form.brand}
                onChange={(val) => setForm({ ...form, brand: val })}
                options={[{ value: '', label: 'Select Brand' }, ...(dropdowns.brands || []).map((b) => ({ value: b.name, label: b.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <CustomSelect
                clearable
                placeholder="Select Category"
                value={form.category}
                onChange={(val) => setForm({ ...form, category: val })}
                options={[{ value: '', label: 'Select Category' }, ...(dropdowns.productCategories || []).map((c) => ({ value: c.name, label: c.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Interested Product</label>
              <CustomSelect
                clearable
                placeholder="Select or specify below"
                value={form.product}
                onChange={(val) => setForm({ ...form, product: val })}
                options={[{ value: '', label: 'Select or specify below' }, ...(dropdowns.products || []).map((p) => ({ value: p.name, label: `${p.name} (${p.brand})` }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Assigned Employee</label>
              <CustomSelect
                placeholder="Unassigned"
                value={form.assignedEmployee}
                onChange={(val) => setForm({ ...form, assignedEmployee: val })}
                options={[{ value: '', label: 'Unassigned' }, ...(dropdowns.employees || []).map((emp) => ({ value: emp.id, label: `${emp.name} (${emp.role})` }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect
                searchable={false}
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val })}
                options={LEAD_STATUSES}
              />
            </div>
            <div>
              <label className={labelCls}>Estimated Value (₹)</label>
              <input
                type="number"
                min="0"
                value={form.estimatedValue}
                onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Requirement / Notes</label>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className={inputCls}
              placeholder="Site requirement, bathrooms/head/TDS details..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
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
              {saving ? 'Saving...' : editingLead ? 'Update Lead' : 'Create Lead'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Schedule Follow-up Modal */}
      <AdminModal
        isOpen={Boolean(followUpTarget)}
        onClose={() => setFollowUpTarget(null)}
        title={`Schedule Follow-up — ${followUpTarget?.customerName || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateFollowUp} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Date *</label>
              <input
                type="date"
                required
                value={followUpForm.followUpDate}
                onChange={(e) => setFollowUpForm({ ...followUpForm, followUpDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Time</label>
              <input
                type="text"
                value={followUpForm.followUpTime}
                onChange={(e) => setFollowUpForm({ ...followUpForm, followUpTime: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Follow-up Type</label>
            <CustomSelect
              searchable={false}
              value={followUpForm.followUpType}
              onChange={(val) => setFollowUpForm({ ...followUpForm, followUpType: val })}
              options={['Call', 'WhatsApp', 'Site Visit', 'Email', 'Meeting']}
            />
          </div>
          <div>
            <label className={labelCls}>Notes</label>
            <textarea
              rows={3}
              value={followUpForm.notes}
              onChange={(e) => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
              className={inputCls}
              placeholder="Quotation discussion or site survey reminder..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFollowUpTarget(null)}
              className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold"
            >
              Save Follow-up
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
