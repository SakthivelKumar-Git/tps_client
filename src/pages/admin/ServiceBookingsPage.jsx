import React, { useState, useEffect } from 'react';
import { Plus, Calendar as CalendarIcon, Table as TableIcon, CheckCircle2, Printer } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, formatCurrency, formatInputDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const BOOKING_STATUSES = [
  'Pending Confirmation',
  'Confirmed',
  'Technician Assigned',
  'In Progress',
  'Completed',
  'Rescheduled',
  'Cancelled'
];

export default function ServiceBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'calendar'

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: 'All', technician: 'All', priority: 'All' });
  const [dropdowns, setDropdowns] = useState({ brands: [], serviceTypes: [], technicians: [], timeSlots: [] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    brand: '',
    product: '',
    serviceType: '',
    serviceAddress: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '09:00 AM - 11:00 AM',
    assignedTechnician: '',
    priority: 'Medium',
    estimatedCharges: 0,
    status: 'Confirmed',
    notes: ''
  });

  // Complete Service -> ServiceRecord modal
  const [completeTarget, setCompleteTarget] = useState(null);
  const [completeForm, setCompleteForm] = useState({
    customerComplaint: '',
    diagnosis: '',
    workPerformed: '',
    labourCharges: 0,
    partsCharges: 0,
    paymentStatus: 'Paid',
    nextServiceDate: '',
    technicianRemarks: ''
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchBookings = async (pageOverride) => {
    setLoading(true);
    try {
      const res = await api.getServiceBookings({
        page: viewMode === 'calendar' ? 1 : (pageOverride ?? pagination.page),
        limit: viewMode === 'calendar' ? 100 : pagination.limit,
        search,
        status: filters.status,
        technician: filters.technician,
        priority: filters.priority
      });
      setBookings(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(1);
  }, [search, filters, viewMode, pagination.limit]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      customerName: '',
      phone: '',
      brand: dropdowns.brands?.[0]?.name || 'GRUNDFOS',
      product: '',
      serviceType: dropdowns.serviceTypes?.[0]?.name || 'Pressure Pump Repair & Servicing',
      serviceAddress: '',
      appointmentDate: new Date().toISOString().split('T')[0],
      appointmentTime: dropdowns.timeSlots?.[0] || '09:00 AM - 11:00 AM',
      assignedTechnician: '',
      priority: 'Medium',
      estimatedCharges: 0,
      status: 'Confirmed',
      notes: ''
    });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      customerName: b.customerName || '',
      phone: b.phone || '',
      brand: b.brand || '',
      product: b.product || '',
      serviceType: b.serviceType || '',
      serviceAddress: b.serviceAddress || '',
      appointmentDate: formatInputDate(b.appointmentDate),
      appointmentTime: b.appointmentTime || '09:00 AM - 11:00 AM',
      assignedTechnician: b.assignedTechnician || '',
      priority: b.priority || 'Medium',
      estimatedCharges: b.estimatedCharges || 0,
      status: b.status || 'Confirmed',
      notes: b.notes || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await api.updateServiceBooking(editing.id, form);
      } else {
        await api.createServiceBooking(form);
      }
      setModalOpen(false);
      fetchBookings();
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Failed to save booking');
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!completeTarget) return;
    try {
      await api.createServiceRecord({
        booking: completeTarget.id,
        bookingId: completeTarget.bookingId,
        customer: completeTarget.customer,
        customerName: completeTarget.customerName,
        phone: completeTarget.phone,
        productName: completeTarget.product,
        brand: completeTarget.brand,
        model: completeTarget.productModel,
        technician: completeTarget.assignedTechnician,
        technicianName: completeTarget.assignedTechnicianName,
        ...completeForm
      });
      setCompleteTarget(null);
      toast.success('Service record saved and booking marked Completed!');
      fetchBookings();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to complete service');
    }
  };

  const columns = [
    { key: 'bookingId', label: 'Booking ID', sortable: true, render: (r) => <span className="font-bold text-[#6255F5] dark:text-[#7185FF]">{r.bookingId}</span> },
    { key: 'enquiryId', label: 'Enquiry Ref', render: (r) => r.enquiryId || 'Direct' },
    { key: 'customerName', label: 'Customer', sortable: true, render: (r) => <span className="font-semibold">{r.customerName}</span> },
    { key: 'brand', label: 'Brand' },
    { key: 'serviceType', label: 'Service Type' },
    { key: 'appointmentDate', label: 'Appointment Date', sortable: true, render: (r) => `${formatDate(r.appointmentDate)} · ${r.appointmentTime}` },
    { key: 'assignedTechnicianName', label: 'Technician', render: (r) => r.assignedTechnicianName || 'Unassigned' },
    { key: 'priority', label: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'estimatedCharges', label: 'Est. Charges', render: (r) => formatCurrency(r.estimatedCharges) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> }
  ];

  // Group bookings by date for Calendar View
  const groupedByDate = bookings.reduce((acc, b) => {
    const key = formatInputDate(b.appointmentDate) || 'Unscheduled';
    if (!acc[key]) acc[key] = [];
    acc[key].push(b);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
            Service Bookings
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Manage technician appointments, rescheduling, and service completion records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'table' ? 'bg-[#6255F5] text-white' : 'text-[#64748B] dark:text-[#A1A4B3]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'calendar' ? 'bg-[#6255F5] text-white' : 'text-[#64748B] dark:text-[#A1A4B3]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Schedule View
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold inline-flex items-center gap-1.5 no-print"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <DataTable
          title="Bookings"
          columns={columns}
          data={bookings}
          loading={loading}
          pagination={pagination}
          onPageChange={(p) => fetchBookings(p)}
          onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search booking ID, enquiry ref, customer, phone..."
          filters={[
            { key: 'status', label: 'Status', options: BOOKING_STATUSES },
            { key: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High', 'Urgent'] },
            {
              key: 'technician',
              label: 'Technician',
              options: (dropdowns.technicians || []).map((t) => ({ value: t.id, label: t.name }))
            }
          ]}
          filterValues={filters}
          onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
          onClearFilters={() => setFilters({ status: 'All', technician: 'All', priority: 'All' })}
          onEdit={openEdit}
          onDelete={async (r) => {
            await api.deleteServiceBooking(r.id);
            fetchBookings();
          }}
          statusOptions={BOOKING_STATUSES}
          onStatusChange={async (row, st) => {
            await api.updateServiceBooking(row.id, { status: st });
            fetchBookings();
          }}
          extraRowActions={[
            {
              label: 'Complete & Log Service',
              icon: CheckCircle2,
              onClick: (row) => {
                setCompleteTarget(row);
                setCompleteForm({
                  customerComplaint: row.notes || '',
                  diagnosis: '',
                  workPerformed: '',
                  labourCharges: row.estimatedCharges || 0,
                  partsCharges: 0,
                  paymentStatus: 'Paid',
                  nextServiceDate: '',
                  technicianRemarks: ''
                });
              }
            }
          ]}
          exportFilename="tps-service-bookings"
          primaryAction={
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Booking
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Booking
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Object.entries(groupedByDate)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([dateKey, items]) => (
                <div key={dateKey} className={`${cardCls} p-4 space-y-3`}>
                  <div className="flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#30313D] pb-2">
                    <span className="font-heading font-bold text-sm text-[#6255F5] dark:text-[#7185FF]">
                      {formatDate(dateKey)}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{items.length} appointment(s)</span>
                  </div>
                  <div className="space-y-2.5">
                    {items.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => openEdit(b)}
                        className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] hover:ring-1 hover:ring-[#6255F5] cursor-pointer space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{b.bookingId}</span>
                          <StatusBadge status={b.status} />
                        </div>
                        <div className="font-semibold">{b.customerName} · {b.phone}</div>
                        <div className="text-[#64748B] dark:text-[#A1A4B3]">
                          {b.serviceType} · {b.appointmentTime}
                        </div>
                        <div className="text-[11px] font-medium text-[#0757C8] dark:text-[#7185FF]">
                          Tech: {b.assignedTechnicianName || 'Unassigned'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Create / Edit Booking Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Update Booking ${editing.bookingId}` : 'Create Service Booking'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs border border-red-200 dark:border-red-500/30">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Phone *</label><input required className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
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
              <label className={labelCls}>Service Type *</label>
              <CustomSelect
                required
                value={form.serviceType}
                onChange={(val) => setForm({ ...form, serviceType: val })}
                options={(dropdowns.serviceTypes || []).map((t) => t.name)}
              />
            </div>
            <div><label className={labelCls}>Appointment Date *</label><input type="date" required className={inputCls} value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Appointment Time</label>
              <CustomSelect
                searchable={false}
                value={form.appointmentTime}
                onChange={(val) => setForm({ ...form, appointmentTime: val })}
                options={dropdowns.timeSlots || ['09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM']}
              />
            </div>
            <div>
              <label className={labelCls}>Assigned Technician</label>
              <CustomSelect
                placeholder="Unassigned"
                value={form.assignedTechnician}
                onChange={(val) => setForm({ ...form, assignedTechnician: val })}
                options={[{ value: '', label: 'Unassigned' }, ...(dropdowns.technicians || []).map((t) => ({ value: t.id, label: t.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Booking Status</label>
              <CustomSelect
                searchable={false}
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val })}
                options={BOOKING_STATUSES}
              />
            </div>
            <div><label className={labelCls}>Estimated Charges (₹)</label><input type="number" min="0" className={inputCls} value={form.estimatedCharges} onChange={(e) => setForm({ ...form, estimatedCharges: e.target.value })} /></div>
            <div><label className={labelCls}>Product / Model</label><input className={inputCls} value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Service Address</label><input className={inputCls} value={form.serviceAddress} onChange={(e) => setForm({ ...form, serviceAddress: e.target.value })} /></div>
          <div><label className={labelCls}>Notes</label><textarea rows={2} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Booking'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Complete Service & Record Details Modal */}
      <AdminModal
        isOpen={Boolean(completeTarget)}
        onClose={() => setCompleteTarget(null)}
        title={`Complete Service — ${completeTarget?.bookingId || ''}`}
        subtitle="Creates official service record and updates customer service history"
      >
        <form onSubmit={handleCompleteSubmit} className="space-y-3.5">
          <div><label className={labelCls}>Customer Complaint</label><input className={inputCls} value={completeForm.customerComplaint} onChange={(e) => setCompleteForm({ ...completeForm, customerComplaint: e.target.value })} /></div>
          <div><label className={labelCls}>Technical Diagnosis</label><input className={inputCls} value={completeForm.diagnosis} onChange={(e) => setCompleteForm({ ...completeForm, diagnosis: e.target.value })} /></div>
          <div><label className={labelCls}>Work Performed *</label><textarea required rows={2} className={inputCls} value={completeForm.workPerformed} onChange={(e) => setCompleteForm({ ...completeForm, workPerformed: e.target.value })} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label className={labelCls}>Labour Charges (₹)</label><input type="number" min="0" className={inputCls} value={completeForm.labourCharges} onChange={(e) => setCompleteForm({ ...completeForm, labourCharges: e.target.value })} /></div>
            <div><label className={labelCls}>Parts Charges (₹)</label><input type="number" min="0" className={inputCls} value={completeForm.partsCharges} onChange={(e) => setCompleteForm({ ...completeForm, partsCharges: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Payment Status</label>
              <CustomSelect
                searchable={false}
                value={completeForm.paymentStatus}
                onChange={(val) => setCompleteForm({ ...completeForm, paymentStatus: val })}
                options={['Paid', 'Pending', 'Partial', 'Warranty Covered', 'AMC Covered']}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Next Service Date</label><input type="date" className={inputCls} value={completeForm.nextServiceDate} onChange={(e) => setCompleteForm({ ...completeForm, nextServiceDate: e.target.value })} /></div>
            <div><label className={labelCls}>Technician Remarks</label><input className={inputCls} value={completeForm.technicianRemarks} onChange={(e) => setCompleteForm({ ...completeForm, technicianRemarks: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCompleteTarget(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">Save Service Record</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
