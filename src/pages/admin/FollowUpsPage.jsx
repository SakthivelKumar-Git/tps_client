import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, formatInputDate, inputCls, labelCls } from '../../utils/crmUtils';

const CATEGORIES = [
  'Lead Follow-up',
  'Customer Follow-up',
  'Service Follow-up',
  'Quotation Follow-up',
  'Warranty Follow-up',
  'AMC Renewal Follow-up'
];
const TYPES = ['Call', 'WhatsApp', 'Site Visit', 'Email', 'Meeting'];
const VIEWS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'today', label: 'Today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
  { id: 'history', label: 'All History' }
];

export default function FollowUpsPage({ defaultView = 'upcoming' }) {
  const toast = useToast();
  const [view, setView] = useState(defaultView);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ category: 'All', status: 'All' });
  const [dropdowns, setDropdowns] = useState({ employees: [] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    category: 'Lead Follow-up',
    relatedModel: 'Customer',
    relatedRef: '',
    customerName: '',
    phone: '',
    contactPerson: '',
    assignedEmployee: '',
    followUpDate: new Date().toISOString().split('T')[0],
    followUpTime: '11:00 AM',
    followUpType: 'Call',
    outcome: '',
    nextFollowUpDate: '',
    nextFollowUpType: 'Call',
    rescheduleReason: '',
    notes: '',
    status: 'Upcoming'
  });

  useEffect(() => {
    setView(defaultView);
  }, [defaultView]);

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchItems = async (pageOverride) => {
    setLoading(true);
    try {
      const res = await api.getFollowUps({
        view,
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        category: filters.category,
        status: filters.status
      });
      setItems(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
  }, [view, search, filters, pagination.limit]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      category: 'Customer Follow-up',
      relatedModel: 'Customer',
      relatedRef: '',
      customerName: '',
      phone: '',
      contactPerson: '',
      assignedEmployee: '',
      followUpDate: new Date().toISOString().split('T')[0],
      followUpTime: '11:00 AM',
      followUpType: 'Call',
      outcome: '',
      nextFollowUpDate: '',
      nextFollowUpType: 'Call',
      rescheduleReason: '',
      notes: '',
      status: 'Upcoming'
    });
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({
      category: f.category || 'Customer Follow-up',
      relatedModel: f.relatedModel || 'Customer',
      relatedRef: f.relatedRef || '',
      customerName: f.customerName || '',
      phone: f.phone || '',
      contactPerson: f.contactPerson || '',
      assignedEmployee: f.assignedEmployee || '',
      followUpDate: formatInputDate(f.followUpDate),
      followUpTime: f.followUpTime || '11:00 AM',
      followUpType: f.followUpType || 'Call',
      outcome: f.outcome || '',
      nextFollowUpDate: formatInputDate(f.nextFollowUpDate) || '',
      nextFollowUpType: f.nextFollowUpType || 'Call',
      rescheduleReason: '',
      notes: f.notes || '',
      status: f.status || 'Upcoming'
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editing) {
        await api.updateFollowUp(editing.id, form);
        toast.success('Follow-up updated');
      } else {
        await api.createFollowUp(form);
        toast.success('Follow-up scheduled');
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save follow-up');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'followUpId', label: 'Follow-up ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.followUpId}</span> },
    { key: 'category', label: 'Category' },
    { key: 'relatedRef', label: 'Related Record', render: (r) => r.relatedRef || r.relatedModel || '—' },
    { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold">{r.customerName}</span> },
    { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
    { key: 'assignedEmployeeName', label: 'Assigned Employee', render: (r) => r.assignedEmployeeName || 'Unassigned' },
    { key: 'followUpDate', label: 'Date & Time', render: (r) => `${formatDate(r.followUpDate)} · ${r.followUpTime}` },
    { key: 'followUpType', label: 'Type' },
    { key: 'notes', label: 'Notes', render: (r) => <span className="line-clamp-1 max-w-[180px]">{r.notes || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
          Follow-up Management
        </h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Schedule and complete sales, quotation, service, warranty, and AMC renewal follow-ups.
        </p>
      </div>

      {/* View Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              view === v.id
                ? 'bg-[#6255F5] text-white'
                : 'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B] dark:text-[#A1A4B3]'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <DataTable
        title="Follow-ups"
        columns={columns}
        data={items}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => fetchItems(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer, phone, follow-up ID, notes..."
        filters={[
          { key: 'category', label: 'Category', options: CATEGORIES },
          { key: 'status', label: 'Status', options: ['Upcoming', 'Pending', 'Completed', 'Missed', 'Cancelled'] }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => setFilters({ category: 'All', status: 'All' })}
        onEdit={openEdit}
        onDelete={async (r) => {
          await api.deleteFollowUp(r.id);
          fetchItems();
        }}
        extraRowActions={[
          {
            label: 'Mark Completed',
            icon: CheckCircle2,
            onClick: async (row) => {
              await api.updateFollowUp(row.id, { status: 'Completed' });
              fetchItems();
            }
          }
        ]}
        exportFilename="tps-followups"
        primaryAction={
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Schedule Follow-up
          </button>
        }
      />

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Follow-up ${editing.followUpId}` : 'Schedule Follow-up'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Category</label>
              <CustomSelect searchable={false} value={form.category} onChange={(val) => setForm({ ...form, category: val })} options={CATEGORIES} />
            </div>
            <div><label className={labelCls}>Related Reference (e.g. TPS-LD-...)</label><input className={inputCls} value={form.relatedRef} onChange={(e) => setForm({ ...form, relatedRef: e.target.value })} /></div>
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Contact Person</label><input className={inputCls} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} placeholder="Site / Purchasing Contact" /></div>
            <div><label className={labelCls}>Follow-up Date *</label><input type="date" required className={inputCls} value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} /></div>
            <div><label className={labelCls}>Time</label><input className={inputCls} value={form.followUpTime} onChange={(e) => setForm({ ...form, followUpTime: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Channel / Type</label>
              <CustomSelect searchable={false} value={form.followUpType} onChange={(val) => setForm({ ...form, followUpType: val })} options={TYPES} />
            </div>
            <div>
              <label className={labelCls}>Assigned Employee</label>
              <CustomSelect
                value={form.assignedEmployee}
                onChange={(val) => setForm({ ...form, assignedEmployee: val })}
                options={[{ value: '', label: 'Unassigned' }, ...(dropdowns.employees || []).map((emp) => ({ value: emp.id, label: emp.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <CustomSelect
                searchable={false}
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val })}
                options={['Upcoming', 'Pending', 'Rescheduled', 'Completed', 'Missed', 'Cancelled']}
              />
            </div>
            <div><label className={labelCls}>Next Follow-up Date (Optional)</label><input type="date" className={inputCls} value={form.nextFollowUpDate} onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Next Follow-up Type</label>
              <CustomSelect searchable={false} value={form.nextFollowUpType} onChange={(val) => setForm({ ...form, nextFollowUpType: val })} options={TYPES} />
            </div>
          </div>
          <div><label className={labelCls}>Outcome / Discussion Result</label><input className={inputCls} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} placeholder="Customer response or quotation feedback" /></div>
          {editing && (
            <div><label className={labelCls}>Reschedule Reason (recorded if date/time changes)</label><input className={inputCls} value={form.rescheduleReason} onChange={(e) => setForm({ ...form, rescheduleReason: e.target.value })} placeholder="Reason for changing follow-up slot" /></div>
          )}
          <div><label className={labelCls}>Notes</label><textarea rows={2} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          {editing?.rescheduleHistory?.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171821] border border-[#E5EAF2] dark:border-[#30313D] space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Reschedule Audit History</div>
              {editing.rescheduleHistory.map((h, i) => (
                <div key={i} className="text-[11px] text-[#475569] dark:text-[#A1A4B3]">
                  {formatDate(h.previousDate)} ({h.previousTime}) → <strong>{formatDate(h.newDate)} ({h.newTime})</strong> by {h.rescheduledByName} on {formatDate(h.timestamp)}
                  {h.reason ? ` — ${h.reason}` : ''}
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Follow-up</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
