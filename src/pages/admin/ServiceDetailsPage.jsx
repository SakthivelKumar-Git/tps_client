import React, { useState, useEffect } from 'react';
import { Plus, Printer } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, formatCurrency, formatInputDate, inputCls, labelCls } from '../../utils/crmUtils';

const PAYMENT_STATUSES = ['Paid', 'Pending', 'Partial', 'Warranty Covered', 'AMC Covered'];

export default function ServiceDetailsPage({ historyMode = false }) {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ paymentStatus: 'All', brand: 'All' });
  const [dropdowns, setDropdowns] = useState({ brands: [], technicians: [] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [printRecord, setPrintRecord] = useState(null);

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    productName: '',
    brand: '',
    model: '',
    serialNumber: '',
    technician: '',
    serviceDate: new Date().toISOString().split('T')[0],
    customerComplaint: '',
    diagnosis: '',
    workPerformed: '',
    partsReplacedText: '',
    labourCharges: 0,
    partsCharges: 0,
    paymentStatus: 'Paid',
    nextServiceDate: '',
    technicianRemarks: ''
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchRecords = async (pageOverride) => {
    setLoading(true);
    try {
      const res = await api.getServiceRecords({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        paymentStatus: filters.paymentStatus,
        brand: filters.brand
      });
      setRecords(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(1);
  }, [search, filters, pagination.limit]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      customerName: '',
      phone: '',
      productName: '',
      brand: dropdowns.brands?.[0]?.name || 'GRUNDFOS',
      model: '',
      serialNumber: '',
      technician: '',
      serviceDate: new Date().toISOString().split('T')[0],
      customerComplaint: '',
      diagnosis: '',
      workPerformed: '',
      partsReplacedText: '',
      labourCharges: 0,
      partsCharges: 0,
      paymentStatus: 'Paid',
      nextServiceDate: '',
      technicianRemarks: ''
    });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      customerName: r.customerName || '',
      phone: r.phone || '',
      productName: r.productName || '',
      brand: r.brand || '',
      model: r.model || '',
      serialNumber: r.serialNumber || '',
      technician: r.technician || '',
      serviceDate: formatInputDate(r.serviceDate),
      customerComplaint: r.customerComplaint || '',
      diagnosis: r.diagnosis || '',
      workPerformed: r.workPerformed || '',
      partsReplacedText: (r.partsReplaced || []).map((p) => `${p.name} x${p.quantity || 1}`).join(', '),
      labourCharges: r.labourCharges || 0,
      partsCharges: r.partsCharges || 0,
      paymentStatus: r.paymentStatus || 'Paid',
      nextServiceDate: formatInputDate(r.nextServiceDate),
      technicianRemarks: r.technicianRemarks || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const partsReplaced = form.partsReplacedText
        ? form.partsReplacedText.split(',').map((s) => ({ name: s.trim(), quantity: 1, unitCost: 0 })).filter((p) => p.name)
        : [];
      const payload = {
        ...form,
        partsReplaced,
        labourCharges: Number(form.labourCharges || 0),
        partsCharges: Number(form.partsCharges || 0),
        totalCharges: Number(form.labourCharges || 0) + Number(form.partsCharges || 0)
      };
      if (editing) {
        await api.updateServiceRecord(editing.id, payload);
      } else {
        await api.createServiceRecord(payload);
      }
      setModalOpen(false);
      toast.success(editing ? 'Service record updated' : 'Service record saved');
      fetchRecords();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save service record');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'serviceId', label: 'Service ID', sortable: true, render: (r) => <span className="font-bold text-[#6255F5] dark:text-[#7185FF]">{r.serviceId}</span> },
    { key: 'bookingId', label: 'Booking ID', render: (r) => r.bookingId || '—' },
    { key: 'customerName', label: 'Customer', sortable: true, render: (r) => <span className="font-semibold">{r.customerName}</span> },
    { key: 'productName', label: 'Product & Brand', render: (r) => `${r.productName || '—'} (${r.brand || '—'})` },
    { key: 'technicianName', label: 'Technician', render: (r) => r.technicianName || '—' },
    { key: 'serviceDate', label: 'Service Date', sortable: true, render: (r) => formatDate(r.serviceDate), exportValue: (r) => formatDate(r.serviceDate) },
    { key: 'workPerformed', label: 'Work Performed', render: (r) => <span className="line-clamp-1 max-w-[200px]">{r.workPerformed}</span> },
    { key: 'totalCharges', label: 'Total Charges', sortable: true, render: (r) => <span className="font-bold">{formatCurrency(r.totalCharges)}</span> },
    { key: 'paymentStatus', label: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
          {historyMode ? 'Service History' : 'Service Details & Completion Records'}
        </h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Complete technical job cards, parts replaced, charges, and printable service reports.
        </p>
      </div>

      <DataTable
        title="Service Records"
        columns={columns}
        data={records}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => fetchRecords(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search service ID, booking ID, customer, model, technician..."
        filters={[
          { key: 'paymentStatus', label: 'Payment', options: PAYMENT_STATUSES },
          { key: 'brand', label: 'Brand', options: (dropdowns.brands || []).map((b) => b.name) }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ paymentStatus: 'All', brand: 'All' })}
        onView={(r) => setPrintRecord(r)}
        onEdit={openEdit}
        onDelete={async (r) => {
          await api.deleteServiceRecord(r.id);
          fetchRecords();
        }}
        extraRowActions={[
          {
            label: 'Print Service Report',
            icon: Printer,
            onClick: (r) => setPrintRecord(r)
          }
        ]}
        exportFilename="tps-service-records"
        primaryAction={
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Service Record
          </button>
        }
      />

      {/* Add / Edit Record Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Service Record ${editing.serviceId}` : 'New Service Completion Record'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Product Name</label><input className={inputCls} value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} /></div>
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
            <div><label className={labelCls}>Model</label><input className={inputCls} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Technician</label>
              <CustomSelect
                placeholder="Select Technician"
                value={form.technician}
                onChange={(val) => setForm({ ...form, technician: val })}
                options={[{ value: '', label: 'Select Technician' }, ...(dropdowns.technicians || []).map((t) => ({ value: t.id, label: t.name }))]}
              />
            </div>
            <div><label className={labelCls}>Service Date</label><input type="date" className={inputCls} value={form.serviceDate} onChange={(e) => setForm({ ...form, serviceDate: e.target.value })} /></div>
            <div><label className={labelCls}>Next Service Date</label><input type="date" className={inputCls} value={form.nextServiceDate} onChange={(e) => setForm({ ...form, nextServiceDate: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Customer Complaint</label><input className={inputCls} value={form.customerComplaint} onChange={(e) => setForm({ ...form, customerComplaint: e.target.value })} /></div>
          <div><label className={labelCls}>Diagnosis</label><input className={inputCls} value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></div>
          <div><label className={labelCls}>Work Performed *</label><textarea required rows={2} className={inputCls} value={form.workPerformed} onChange={(e) => setForm({ ...form, workPerformed: e.target.value })} /></div>
          <div><label className={labelCls}>Parts Replaced (comma-separated)</label><input className={inputCls} placeholder="e.g. SKF 6308 Bearing, Mechanical Seal" value={form.partsReplacedText} onChange={(e) => setForm({ ...form, partsReplacedText: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className={labelCls}>Labour Charges (₹)</label><input type="number" min="0" className={inputCls} value={form.labourCharges} onChange={(e) => setForm({ ...form, labourCharges: e.target.value })} /></div>
            <div><label className={labelCls}>Parts Charges (₹)</label><input type="number" min="0" className={inputCls} value={form.partsCharges} onChange={(e) => setForm({ ...form, partsCharges: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Payment Status</label>
              <CustomSelect
                searchable={false}
                value={form.paymentStatus}
                onChange={(val) => setForm({ ...form, paymentStatus: val })}
                options={PAYMENT_STATUSES}
              />
            </div>
          </div>
          <div><label className={labelCls}>Technician Remarks</label><input className={inputCls} value={form.technicianRemarks} onChange={(e) => setForm({ ...form, technicianRemarks: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Record</button>
          </div>
        </form>
      </AdminModal>

      {/* Printable Service Report Modal */}
      <AdminModal
        isOpen={Boolean(printRecord)}
        onClose={() => setPrintRecord(null)}
        title={`Service Job Card — ${printRecord?.serviceId || ''}`}
      >
        {printRecord && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#30313D] pb-3">
              <div>
                <div className="font-heading font-bold text-base">TRUE POWER SOLUTIONS</div>
                <div className="text-[#64748B]">Kuranguchavadi, Salem – 636 004 • 91597 87878</div>
              </div>
              <StatusBadge status={printRecord.paymentStatus} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-[#64748B] block">Customer</span><strong>{printRecord.customerName}</strong> ({printRecord.phone})</div>
              <div><span className="text-[#64748B] block">Service Date</span><strong>{formatDate(printRecord.serviceDate)}</strong></div>
              <div><span className="text-[#64748B] block">Equipment</span><strong>{printRecord.productName} ({printRecord.brand} {printRecord.model})</strong></div>
              <div><span className="text-[#64748B] block">Technician</span><strong>{printRecord.technicianName || '—'}</strong></div>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] space-y-1.5">
              <div><strong>Complaint:</strong> {printRecord.customerComplaint || '—'}</div>
              <div><strong>Diagnosis:</strong> {printRecord.diagnosis || '—'}</div>
              <div><strong>Work Performed:</strong> {printRecord.workPerformed}</div>
              <div><strong>Remarks:</strong> {printRecord.technicianRemarks || '—'}</div>
            </div>
            <div className="flex items-center justify-between border-t border-[#E5EAF2] dark:border-[#30313D] pt-3">
              <div>Labour: <strong>{formatCurrency(printRecord.labourCharges)}</strong> · Parts: <strong>{formatCurrency(printRecord.partsCharges)}</strong></div>
              <div className="text-base font-heading font-bold text-[#6255F5]">Total: {formatCurrency(printRecord.totalCharges)}</div>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#082B55] text-white font-semibold inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5" /> Print Service Report
              </button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
