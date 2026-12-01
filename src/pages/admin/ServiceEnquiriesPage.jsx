import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  Phone,
  MessageSquare,
  CalendarCheck,
  UserCheck,
  Printer,
  Send
} from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal, DetailDrawer } from '../../components/admin/AdminModal';
import { formatDate, formatInputDate, inputCls, labelCls } from '../../utils/crmUtils';
import { validateMobileNumber, validateEmail, extractApiError } from '../../utils/validation';

const ENQUIRY_STATUSES = [
  'New',
  'Pending Review',
  'Contacted',
  'Appointment Scheduled',
  'Assigned',
  'Accepted',
  'In Progress',
  'On Hold',
  'Waiting for Parts',
  'Completed',
  'Cancelled',
  'Rejected'
];
const APPROVAL_STATUSES = ['Pending', 'Approved', 'Rejected'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const DETAIL_TABS = ['Overview', 'Customer Details', 'Product Details', 'Service Details', 'Activity Timeline', 'Internal Notes'];

export default function ServiceEnquiriesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [enquiries, setEnquiries] = useState([]);
  const [statusCounts, setStatusCounts] = useState({ new: 0, pending: 0, inProgress: 0, completed: 0 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || 'All',
    approvalStatus: 'All',
    brand: 'All',
    serviceType: 'All',
    priority: 'All',
    technician: 'All'
  });
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [dropdowns, setDropdowns] = useState({ brands: [], products: [], productCategories: [], subcategories: [], serviceCategories: [], serviceTypes: [], dealers: [], technicians: [], timeSlots: [] });

  // Detail Drawer
  const [selected, setSelected] = useState(null);
  const [drawerTab, setDrawerTab] = useState('Overview');
  const [noteText, setNoteText] = useState('');

  // Create / Edit Enquiry Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [savingEnquiry, setSavingEnquiry] = useState(false);
  const [confirmDeleteEnquiry, setConfirmDeleteEnquiry] = useState(false);
  const [deletingEnquiry, setDeletingEnquiry] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [submissionToken, setSubmissionToken] = useState('');
  const [matchedCustomer, setMatchedCustomer] = useState(null);
  const [createForm, setCreateForm] = useState({
    customerId: '',
    customerName: '',
    phone: '',
    email: '',
    company: '',
    altPhone: '',
    referral: '',
    serviceAddress: '',
    city: 'Salem',
    pincode: '',
    location: '',
    showPurchasedOnly: false,
    brand: '',
    productCategory: 'Pressure Pump Service',
    subcategory: '',
    productModel: '',
    serialNumber: '',
    selectedProducts: [],
    serviceType: 'Pressure Pump Repair & Servicing',
    serviceDate: '',
    assignedTechnician: '',
    dealer: '',
    estimatedCost: '',
    remarks: '',
    specialInstructions: '',
    problemDescription: '',
    preferredDate: '',
    preferredTimeSlot: '09:00 AM - 11:00 AM',
    priority: 'Medium',
    status: 'New'
  });

  // Convert to Booking Modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '10:00 AM - 12:00 PM',
    assignedTechnician: '',
    priority: 'Medium',
    estimatedCharges: 0,
    allowMultipleVisits: false,
    notes: ''
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchEnquiries = async (pageOverride) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getServiceEnquiries({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        status: filters.status,
        approvalStatus: filters.approvalStatus,
        brand: filters.brand,
        serviceType: filters.serviceType,
        priority: filters.priority,
        technician: filters.technician,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder
      });
      setEnquiries(res.data || []);
      if (res.statusCounts) setStatusCounts(res.statusCounts);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load service enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries(1);
  }, [search, filters, dateRange, sort, pagination.limit]);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      api.getServiceEnquiry(idParam).then((data) => {
        if (data) setSelected(data);
      }).catch(() => {});
    }
  }, [searchParams]);

  const openDetail = async (row) => {
    try {
      const full = await api.getServiceEnquiry(row.id);
      setSelected(full);
      setDrawerTab('Overview');
    } catch {
      setSelected(row);
    }
  };

  const handlePhoneLookup = async (val) => {
    setCreateForm((prev) => ({ ...prev, phone: val }));
    const digits = String(val || '').replace(/\D/g, '');
    if (digits.length >= 10) {
      try {
        const res = await api.lookupCustomerByPhone(val);
        setMatchedCustomer(res?.found && res.data ? res.data : null);
      } catch {
        // ignore lookup failure
      }
    } else {
      setMatchedCustomer(null);
    }
  };

  const applyMatchedCustomer = () => {
    if (!matchedCustomer) return;
    setCreateForm((prev) => ({
      ...prev,
      customerId: matchedCustomer.id || matchedCustomer._id || '',
      customerName: matchedCustomer.name || prev.customerName,
      email: matchedCustomer.email || prev.email,
      company: matchedCustomer.company || prev.company,
      serviceAddress: matchedCustomer.address || prev.serviceAddress,
      city: matchedCustomer.city || prev.city,
      referral: matchedCustomer.referralName || prev.referral
    }));
    toast.success(`Auto-filled customer ${matchedCustomer.customerId}`);
  };

  const openCreateEnquiry = () => {
    setEditingEnquiry(null);
    setMatchedCustomer(null);
    setEnquiryError('');
    setSubmissionToken(`srv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setCreateForm({
      customerId: '',
      customerName: '',
      phone: '',
      email: '',
      company: '',
      altPhone: '',
      referral: '',
      serviceAddress: '',
      city: 'Salem',
      pincode: '',
      location: '',
      showPurchasedOnly: false,
      brand: dropdowns.brands?.[0]?.name || 'Grundfos',
      productCategory: dropdowns.productCategories?.[0]?.name || 'Grundfos',
      subcategory: '',
      productModel: '',
      serialNumber: '',
      selectedProducts: [],
      serviceType: dropdowns.serviceTypes?.[0]?.name || 'Pressure Pump Repair & Servicing',
      serviceDate: new Date().toISOString().split('T')[0],
      assignedTechnician: '',
      dealer: '',
      estimatedCost: '',
      remarks: '',
      specialInstructions: '',
      problemDescription: '',
      preferredDate: '',
      preferredTimeSlot: dropdowns.timeSlots?.[0] || '09:00 AM - 11:00 AM',
      priority: 'Medium',
      status: 'New'
    });
    setCreateOpen(true);
  };

  const openEditEnquiry = (enq) => {
    setEditingEnquiry(enq);
    setMatchedCustomer(null);
    setEnquiryError('');
    setCreateForm({
      customerId: enq.customer?._id || enq.customer || '',
      customerName: enq.customerName || '',
      phone: enq.phone || '',
      email: enq.email || '',
      company: enq.company || '',
      altPhone: enq.altPhone || '',
      referral: enq.referral || enq.referralName || '',
      serviceAddress: enq.serviceAddress || enq.location || '',
      city: enq.city || 'Salem',
      pincode: enq.pincode || '',
      location: enq.location || '',
      showPurchasedOnly: Boolean(enq.showPurchasedOnly),
      brand: enq.brand || '',
      productCategory: enq.productCategory || 'Pressure Pump Service',
      subcategory: enq.subcategory || '',
      productModel: enq.productModel || '',
      serialNumber: enq.serialNumber || '',
      selectedProducts: enq.selectedProducts || [],
      serviceType: enq.serviceType || 'Pressure Pump Repair & Servicing',
      serviceDate: formatInputDate(enq.serviceDate || enq.preferredDate),
      assignedTechnician: enq.assignedTechnician || '',
      dealer: enq.dealer || '',
      estimatedCost: enq.estimatedCost || '',
      remarks: enq.remarks || '',
      specialInstructions: enq.specialInstructions || '',
      problemDescription: enq.problemDescription || '',
      preferredDate: formatInputDate(enq.preferredDate),
      preferredTimeSlot: enq.preferredTimeSlot || '09:00 AM - 11:00 AM',
      priority: enq.priority || 'Medium',
      status: enq.status || 'New'
    });
    setCreateOpen(true);
  };

  const handleCreateEnquiry = async (e) => {
    e.preventDefault();
    if (savingEnquiry) return;
    if (!createForm.customerName?.trim()) {
      return setEnquiryError('Customer name is required.');
    }
    const phoneErr = validateMobileNumber(createForm.phone, { required: true, label: 'mobile number' });
    if (phoneErr) return setEnquiryError(phoneErr);
    const emailErr = validateEmail(createForm.email, { required: false });
    if (emailErr) return setEnquiryError(emailErr);

    setEnquiryError('');
    setSavingEnquiry(true);
    try {
      if (editingEnquiry) {
        await api.updateServiceEnquiry(editingEnquiry.id || editingEnquiry._id, createForm);
        toast.success('Service enquiry updated successfully.');
      } else {
        await api.createServiceEnquiry({ ...createForm, submissionToken });
        toast.success('Service enquiry created successfully.');
      }
      setCreateOpen(false);
      fetchEnquiries(editingEnquiry ? undefined : 1);
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save service enquiry.');
      setEnquiryError(msg);
      toast.error(msg);
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleUpdateEnquiry = async (id, patch) => {
    await api.updateServiceEnquiry(id, patch);
    fetchEnquiries();
    if (selected && selected.id === id) {
      openDetail({ id });
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !selected) return;
    await api.addServiceEnquiryNote(selected.id, noteText.trim());
    setNoteText('');
    openDetail({ id: selected.id });
  };

  const openConvertToBooking = (enq) => {
    setBookingForm({
      appointmentDate: formatInputDate(enq.preferredDate) || new Date().toISOString().split('T')[0],
      appointmentTime: enq.preferredTimeSlot || dropdowns.timeSlots?.[0] || '09:00 AM - 11:00 AM',
      assignedTechnician: enq.assignedTechnician || '',
      priority: enq.priority || 'Medium',
      estimatedCharges: 0,
      allowMultipleVisits: false,
      notes: enq.internalNotes || ''
    });
    setBookingModalOpen(true);
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await api.createServiceBooking({
        serviceEnquiryId: selected.id,
        serviceType: selected.serviceType,
        ...bookingForm
      });
      setBookingModalOpen(false);
      toast.success('Service booking scheduled successfully!');
      openDetail({ id: selected.id });
      fetchEnquiries();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to schedule booking');
    }
  };

  const summaryCounts = statusCounts;

  const columns = [
    {
      key: 'enquiryId',
      label: 'Enquiry ID',
      sortable: true,
      render: (r) => (
        <button
          type="button"
          onClick={() => openDetail(r)}
          className="font-bold text-[#0757C8] dark:text-[#7185FF] hover:underline whitespace-nowrap"
        >
          {r.enquiryId}
        </button>
      )
    },
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (r) => <span className="font-semibold">{r.customerName}</span>
    },
    { key: 'phone', label: 'Phone', render: (r) => <span className="whitespace-nowrap">{r.phone}</span> },
    { key: 'brand', label: 'Brand', render: (r) => r.brand || '—' },
    { key: 'productModel', label: 'Product', render: (r) => r.productModel || r.productCategory || '—' },
    { key: 'serviceType', label: 'Service Type', render: (r) => <span className="line-clamp-1 max-w-[180px]">{r.serviceType}</span> },
    { key: 'location', label: 'Location', render: (r) => r.location || r.city || 'Salem' },
    {
      key: 'preferredDate',
      label: 'Requested Date',
      sortable: true,
      render: (r) => formatDate(r.preferredDate),
      exportValue: (r) => formatDate(r.preferredDate)
    },
    {
      key: 'assignedTechnicianName',
      label: 'Technician',
      render: (r) => r.assignedTechnicianName || 'Unassigned'
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (r) => <StatusBadge status={r.priority || 'Medium'} />
    },
    {
      key: 'status',
      label: 'Service Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: 'approvalStatus',
      label: 'Approval',
      render: (r) => <StatusBadge status={r.approvalStatus || 'Pending'} />
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      sortable: true,
      render: (r) => formatDate(r.createdAt),
      exportValue: (r) => formatDate(r.createdAt)
    }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
          Service Enquiries
        </h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          All website and phone service requests arrive here automatically for technician assignment and booking.
        </p>
      </div>

      {/* Top 4 Summary Cards matching reference UI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'New Requests', count: summaryCounts.new, accent: 'bg-[#6255F5]', status: 'New' },
          { label: 'Pending / Parts', count: summaryCounts.pending, accent: 'bg-[#FF8A24]', status: 'Pending Review' },
          { label: 'In Progress', count: summaryCounts.inProgress, accent: 'bg-[#0757C8]', status: 'In Progress' },
          { label: 'Completed', count: summaryCounts.completed, accent: 'bg-emerald-500', status: 'Completed' }
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => setFilters((f) => ({ ...f, status: f.status === card.status ? 'All' : card.status }))}
            className="text-left bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl overflow-hidden shadow-crm-card dark:shadow-crm-dark hover:border-[#6255F5]/40 transition-all"
          >
            <div className={`h-2 ${card.accent}`} />
            <div className="p-4">
              <div className="text-xs font-semibold text-[#64748B] dark:text-[#A1A4B3]">{card.label}</div>
              <div className="font-heading font-bold text-2xl mt-1 text-[#172B45] dark:text-[#F5F6FA]">
                {card.count}
              </div>
            </div>
          </button>
        ))}
      </div>

      <DataTable
        title="Service Enquiries"
        columns={columns}
        data={enquiries}
        loading={loading}
        error={error}
        onRetry={() => fetchEnquiries()}
        pagination={pagination}
        onPageChange={(p) => fetchEnquiries(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search TPS-SRV ID, customer, phone, brand, location..."
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSortChange={(col) =>
          setSort((s) => ({
            sortBy: col,
            sortOrder: s.sortBy === col && s.sortOrder === 'desc' ? 'asc' : 'desc'
          }))
        }
        filters={[
          { key: 'status', label: 'Service Status', options: ENQUIRY_STATUSES },
          { key: 'approvalStatus', label: 'Approval Status', options: APPROVAL_STATUSES },
          { key: 'brand', label: 'Brand', options: (dropdowns.brands || []).map((b) => b.name) },
          { key: 'serviceType', label: 'Service', options: (dropdowns.serviceTypes || []).map((t) => t.name) },
          { key: 'priority', label: 'Priority', options: PRIORITIES },
          {
            key: 'technician',
            label: 'Employee / Tech',
            options: (dropdowns.employees || dropdowns.technicians || []).map((t) => ({ value: t.id, label: t.name }))
          }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => {
          setFilters({ status: 'All', approvalStatus: 'All', brand: 'All', serviceType: 'All', priority: 'All', technician: 'All' });
          setDateRange({ startDate: '', endDate: '' });
        }}
        showDateRange
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onView={openDetail}
        onEdit={(r) => {
          setConfirmDeleteEnquiry(false);
          openEditEnquiry(r);
        }}
        extraRowActions={[
          {
            label: 'Approve',
            icon: UserCheck,
            show: (row) => row.approvalStatus !== 'Approved',
            onClick: async (row) => {
              await api.updateServiceEnquiryApproval(row.id, { approvalStatus: 'Approved' });
              toast.success(`${row.enquiryId} Approved`);
              fetchEnquiries();
            }
          },
          {
            label: 'Reject',
            icon: MessageSquare,
            show: (row) => row.approvalStatus !== 'Rejected',
            onClick: async (row) => {
              await api.updateServiceEnquiryApproval(row.id, { approvalStatus: 'Rejected', rejectionReason: 'Rejected via admin table' });
              toast.warning(`${row.enquiryId} Rejected`);
              fetchEnquiries();
            }
          },
          {
            label: 'Convert to Booking',
            icon: CalendarCheck,
            show: (row) => row.status !== 'Converted' && !row.convertedBooking,
            onClick: async (row) => {
              const full = await api.getServiceEnquiry(row.id);
              setSelected(full);
              openConvertToBooking(full);
            }
          }
        ]}
        exportFilename="tps-service-enquiries"
        primaryAction={
          <button
            type="button"
            onClick={openCreateEnquiry}
            className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5346e0] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Enquiry</span>
          </button>
        }
      />

      {/* Detail Drawer */}
      <DetailDrawer
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.enquiryId || 'Service Enquiry'}
        subtitle={`${selected?.customerName || ''} • ${selected?.phone || ''}`}
        badge={selected && <StatusBadge status={selected.status} />}
      >
        {selected && (
          <div className="space-y-5">
            {/* Quick Action Bar */}
            <div className="flex flex-wrap gap-2 pb-4 border-b border-[#E5EAF2] dark:border-[#30313D]">
              <a
                href={`tel:${selected.phone}`}
                className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0757C8] dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call Customer
              </a>
              <a
                href={`https://wa.me/91${String(selected.phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                  `Hello ${selected.customerName}, regarding your TRUE POWER SOLUTIONS service enquiry ${selected.enquiryId} (${selected.serviceType}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <button
                type="button"
                onClick={() => openConvertToBooking(selected)}
                className="px-3 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <CalendarCheck className="w-3.5 h-3.5" /> Convert to Booking
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Report
              </button>
            </div>

            {/* Assign Technician & Status Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]">
              <div>
                <label className={labelCls}>Assign Technician</label>
                <CustomSelect
                  placeholder="Unassigned"
                  value={selected.assignedTechnician || ''}
                  onChange={(val) =>
                    handleUpdateEnquiry(selected.id, {
                      assignedTechnician: val,
                      status: val && selected.status === 'New' ? 'Assigned' : selected.status
                    })
                  }
                  options={[{ value: '', label: 'Unassigned' }, ...(dropdowns.technicians || []).map((t) => ({ value: t.id, label: `${t.name} (${t.serviceArea})` }))]}
                />
              </div>
              <div>
                <label className={labelCls}>Enquiry Status</label>
                <CustomSelect
                  searchable={false}
                  value={selected.status}
                  onChange={(val) => handleUpdateEnquiry(selected.id, { status: val })}
                  options={ENQUIRY_STATUSES}
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E5EAF2] dark:border-[#30313D]">
              {DETAIL_TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDrawerTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    drawerTab === t
                      ? 'bg-[#6255F5] text-white'
                      : 'text-[#64748B] dark:text-[#A1A4B3] hover:bg-slate-100 dark:hover:bg-[#242530]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {drawerTab === 'Overview' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-[#64748B] block">Service Type</span><strong>{selected.serviceType}</strong></div>
                  <div><span className="text-[#64748B] block">Priority</span><StatusBadge status={selected.priority} /></div>
                  <div><span className="text-[#64748B] block">Preferred Date</span><strong>{formatDate(selected.preferredDate)}</strong></div>
                  <div><span className="text-[#64748B] block">Time Slot</span><strong>{selected.preferredTimeSlot || 'Anytime'}</strong></div>
                </div>
                <div>
                  <span className="text-[#64748B] block mb-1">Problem Description</span>
                  <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]">
                    {selected.problemDescription || 'No description provided.'}
                  </div>
                </div>
                {selected.bookings?.length > 0 && (
                  <div>
                    <span className="text-[#64748B] block mb-1.5 font-semibold">Linked Bookings ({selected.bookings.length})</span>
                    {selected.bookings.map((b) => (
                      <div key={b.id} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between mb-2">
                        <div>
                          <div className="font-bold text-[#6255F5]">{b.bookingId} (Visit #{b.visitNumber || 1})</div>
                          <div className="text-[11px] text-[#64748B]">{formatDate(b.appointmentDate)} · {b.appointmentTime}</div>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'Customer Details' && (
              <div className="space-y-2.5 text-xs">
                <div><span className="text-[#64748B]">Customer:</span> <strong>{selected.customerName}</strong></div>
                <div><span className="text-[#64748B]">Mobile:</span> <strong>{selected.phone}</strong></div>
                <div><span className="text-[#64748B]">Alt Phone:</span> <strong>{selected.altPhone || '—'}</strong></div>
                <div><span className="text-[#64748B]">Email:</span> <strong>{selected.email || '—'}</strong></div>
                <div><span className="text-[#64748B]">Address:</span> <strong>{selected.serviceAddress || selected.location || '—'}</strong></div>
                <div><span className="text-[#64748B]">City / PIN:</span> <strong>{selected.city} {selected.pincode}</strong></div>
                {(selected.customer?._id || selected.customer?.id || typeof selected.customer === 'string') && (
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/customers/${selected.customer._id || selected.customer.id || selected.customer}`)}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-[#0757C8] text-white font-semibold"
                  >
                    Open Full Customer Profile
                  </button>
                )}
              </div>
            )}

            {drawerTab === 'Product Details' && (
              <div className="space-y-3 text-xs">
                <div><span className="text-[#64748B]">Brand:</span> <strong>{selected.brand || '—'}</strong></div>
                <div><span className="text-[#64748B]">Product Category:</span> <strong>{selected.productCategory || '—'}</strong></div>
                <div><span className="text-[#64748B]">Product Model:</span> <strong>{selected.productModel || '—'}</strong></div>
                {selected.productImage && (
                  <div>
                    <span className="text-[#64748B] block mb-1.5">Uploaded Photo</span>
                    <img
                      src={selected.productImage}
                      alt="Uploaded pump equipment"
                      className="max-h-56 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] object-contain"
                    />
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'Service Details' && (
              <div className="space-y-2.5 text-xs">
                <div><span className="text-[#64748B]">Service Type:</span> <strong>{selected.serviceType}</strong></div>
                <div><span className="text-[#64748B]">Assigned Technician:</span> <strong>{selected.assignedTechnicianName || 'Unassigned'}</strong></div>
                <div><span className="text-[#64748B]">Additional Notes:</span> <strong>{selected.additionalNotes || '—'}</strong></div>
                <div><span className="text-[#64748B]">Source:</span> <strong>{selected.source || 'Website'}</strong></div>
              </div>
            )}

            {drawerTab === 'Activity Timeline' && (
              <div className="space-y-2.5 text-xs">
                {(selected.timeline || []).map((t) => (
                  <div key={t.id} className="border-l-2 border-[#6255F5] pl-3 py-1">
                    <div className="font-semibold">{t.description}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {t.performedByName} · {formatDate(t.createdAt, true)}
                    </div>
                  </div>
                ))}
                {(selected.timeline || []).length === 0 && (
                  <p className="text-[#64748B]">Registered on {formatDate(selected.createdAt, true)}.</p>
                )}
              </div>
            )}

            {drawerTab === 'Internal Notes' && (
              <div className="space-y-3">
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add technician or coordinator note..."
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" /> Add
                  </button>
                </form>
                <div className="space-y-2">
                  {(selected.notesList || []).map((n, i) => (
                    <div key={n._id || i} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] text-xs">
                      <p>{n.text}</p>
                      <span className="text-[10px] text-[#64748B]">{n.addedBy} · {formatDate(n.createdAt, true)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* New / Edit Service Enquiry Modal */}
      <AdminModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editingEnquiry ? `Edit Service Enquiry ${editingEnquiry.enquiryId}` : 'Register Service Enquiry'}
        subtitle="Searches existing customers automatically by mobile and links TPS-SRV service request"
      >
        <form onSubmit={handleCreateEnquiry} className="space-y-3.5">
          {enquiryError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs border border-red-200 dark:border-red-500/30">
              {enquiryError}
            </div>
          )}
          {matchedCustomer && !editingEnquiry && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs text-emerald-800 dark:text-emerald-200">
                Customer found: <strong>{matchedCustomer.customerId} — {matchedCustomer.name}</strong> ({matchedCustomer.ownedProducts?.length || 0} purchased products)
              </div>
              <button type="button" onClick={applyMatchedCustomer} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold shrink-0">
                Auto-Fill Customer
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Phone *</label><input required className={inputCls} value={createForm.phone} onChange={(e) => handlePhoneLookup(e.target.value)} placeholder="10-digit mobile auto-searches customer" /></div>
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={createForm.customerName} onChange={(e) => setCreateForm({ ...createForm, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input type="email" className={inputCls} value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} /></div>
            <div><label className={labelCls}>Company</label><input className={inputCls} value={createForm.company} onChange={(e) => setCreateForm({ ...createForm, company: e.target.value })} /></div>
            <div><label className={labelCls}>Referral</label><input className={inputCls} value={createForm.referral} onChange={(e) => setCreateForm({ ...createForm, referral: e.target.value })} /></div>
            <div><label className={labelCls}>City</label><input className={inputCls} value={createForm.city} onChange={(e) => setCreateForm({ ...createForm, city: e.target.value })} /></div>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Product Selection</span>
              {matchedCustomer?.ownedProducts?.length > 0 && (
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                  <input type="checkbox" checked={Boolean(createForm.showPurchasedOnly)} onChange={(e) => setCreateForm({ ...createForm, showPurchasedOnly: e.target.checked })} className="rounded accent-[#6255F5]" />
                  <span>Show purchased only ({matchedCustomer.ownedProducts.length})</span>
                </label>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Category</label>
                <CustomSelect
                  clearable
                  value={createForm.productCategory}
                  onChange={(val) => setCreateForm({ ...createForm, productCategory: val })}
                  options={(dropdowns.productCategories || []).map((c) => c.name)}
                />
              </div>
              <div>
                <label className={labelCls}>Product / Model</label>
                <CustomSelect
                  clearable
                  placeholder="Select Product"
                  value={createForm.productModel}
                  onChange={(val) => setCreateForm({ ...createForm, productModel: val })}
                  options={
                    createForm.showPurchasedOnly && matchedCustomer?.ownedProducts?.length
                      ? matchedCustomer.ownedProducts.map((p) => ({ value: p.productName, label: `${p.productName} (${p.serialNumber || 'No S/N'})` }))
                      : (dropdowns.products || [])
                          .filter((p) => !createForm.productCategory || p.category?.toLowerCase() === createForm.productCategory?.toLowerCase())
                          .map((p) => ({ value: p.name, label: p.name }))
                  }
                />
              </div>
              <div><label className={labelCls}>Serial Number</label><input className={inputCls} value={createForm.serialNumber} onChange={(e) => setCreateForm({ ...createForm, serialNumber: e.target.value })} /></div>
              <div>
                <label className={labelCls}>Service Type *</label>
                <CustomSelect value={createForm.serviceType} onChange={(val) => setCreateForm({ ...createForm, serviceType: val })} options={(dropdowns.serviceTypes || []).map((t) => t.name)} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Service Date</label><input type="date" className={inputCls} value={createForm.serviceDate} onChange={(e) => setCreateForm({ ...createForm, serviceDate: e.target.value, preferredDate: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Assigned Technician / Employee</label>
              <CustomSelect
                clearable
                placeholder="Unassigned"
                value={createForm.assignedTechnician}
                onChange={(val) => setCreateForm({ ...createForm, assignedTechnician: val })}
                options={[{ value: '', label: 'Unassigned' }, ...(dropdowns.employees || []).map((t) => ({ value: t.id, label: `${t.name} (${t.role})` }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Dealer</label>
              <CustomSelect
                clearable
                placeholder="Direct / No Dealer"
                value={createForm.dealer}
                onChange={(val) => setCreateForm({ ...createForm, dealer: val })}
                options={[{ value: '', label: 'Direct / No Dealer' }, ...(dropdowns.dealers || []).map((d) => ({ value: d.id, label: d.businessName || d.dealerName }))]}
              />
            </div>
            <div><label className={labelCls}>Estimated Cost (₹)</label><input type="number" min="0" className={inputCls} value={createForm.estimatedCost} onChange={(e) => setCreateForm({ ...createForm, estimatedCost: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Priority</label>
              <CustomSelect searchable={false} value={createForm.priority} onChange={(val) => setCreateForm({ ...createForm, priority: val })} options={PRIORITIES} />
            </div>
            <div>
              <label className={labelCls}>Service Status</label>
              <CustomSelect searchable={false} value={createForm.status} onChange={(val) => setCreateForm({ ...createForm, status: val })} options={ENQUIRY_STATUSES} />
            </div>
            <div><label className={labelCls}>Location</label><input className={inputCls} value={createForm.location} onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })} /></div>
            <div><label className={labelCls}>Service Address</label><input className={inputCls} value={createForm.serviceAddress} onChange={(e) => setCreateForm({ ...createForm, serviceAddress: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Remarks</label><input className={inputCls} value={createForm.remarks} onChange={(e) => setCreateForm({ ...createForm, remarks: e.target.value })} /></div>
          <div><label className={labelCls}>Special Instructions / Problem Description</label><textarea rows={2} className={inputCls} value={createForm.specialInstructions || createForm.problemDescription} onChange={(e) => setCreateForm({ ...createForm, specialInstructions: e.target.value, problemDescription: e.target.value })} /></div>
          {editingEnquiry && confirmDeleteEnquiry && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-red-700 dark:text-red-300">
                Permanently delete service enquiry {editingEnquiry.enquiryId}?
              </span>
              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteEnquiry(false)}
                  disabled={deletingEnquiry}
                  className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 font-semibold hover:bg-red-100/60 dark:hover:bg-red-500/20"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingEnquiry}
                  onClick={async () => {
                    setDeletingEnquiry(true);
                    try {
                      await api.deleteServiceEnquiry(editingEnquiry.id || editingEnquiry._id);
                      toast.success(`${editingEnquiry.enquiryId || 'Service enquiry'} deleted.`);
                      setConfirmDeleteEnquiry(false);
                      setCreateOpen(false);
                      fetchEnquiries();
                    } catch (err) {
                      toast.error(extractApiError(err, 'Failed to delete service enquiry.'));
                    } finally {
                      setDeletingEnquiry(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50"
                >
                  {deletingEnquiry ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <div>
              {editingEnquiry && !confirmDeleteEnquiry && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteEnquiry(true)}
                  className="px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-xs font-semibold"
                >
                  Delete Enquiry
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={savingEnquiry || deletingEnquiry} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold disabled:opacity-50">
                {savingEnquiry ? 'Saving...' : editingEnquiry ? 'Update Enquiry' : 'Register Enquiry'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Convert to Booking Modal */}
      <AdminModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={`Schedule Booking — ${selected?.enquiryId || ''}`}
        subtitle="Convert enquiry into an official technician appointment"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateBooking} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Appointment Date *</label>
              <input type="date" required className={inputCls} value={bookingForm.appointmentDate} onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Time Slot</label>
              <CustomSelect
                searchable={false}
                value={bookingForm.appointmentTime}
                onChange={(val) => setBookingForm({ ...bookingForm, appointmentTime: val })}
                options={dropdowns.timeSlots || ['09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM']}
              />
            </div>
            <div>
              <label className={labelCls}>Assign Technician</label>
              <CustomSelect
                placeholder="Select Technician"
                value={bookingForm.assignedTechnician}
                onChange={(val) => setBookingForm({ ...bookingForm, assignedTechnician: val })}
                options={[{ value: '', label: 'Select Technician' }, ...(dropdowns.technicians || []).map((t) => ({ value: t.id, label: t.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Estimated Charges (₹)</label>
              <input type="number" min="0" className={inputCls} value={bookingForm.estimatedCharges} onChange={(e) => setBookingForm({ ...bookingForm, estimatedCharges: e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#A1A4B3]">
            <input type="checkbox" checked={bookingForm.allowMultipleVisits} onChange={(e) => setBookingForm({ ...bookingForm, allowMultipleVisits: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Allow additional follow-up visit if a booking already exists</span>
          </label>
          <div>
            <label className={labelCls}>Booking Notes</label>
            <textarea rows={2} className={inputCls} value={bookingForm.notes} onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBookingModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Confirm Booking</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
