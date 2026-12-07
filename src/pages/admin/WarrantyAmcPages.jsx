import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw, CreditCard } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { AdminModal } from '../../components/admin/AdminModal';
import AmcRenewalModal from '../../components/admin/AmcRenewalModal';
import AmcDetailModal from '../../components/admin/AmcDetailModal';
import {
  calculateNextMaintenanceDate,
  formatDate,
  formatCurrency,
  formatInputDate,
  getIstTodayKey,
  inputCls,
  labelCls,
  cardCls,
  validateNextMaintenanceDate
} from '../../utils/crmUtils';

export function WarrantyReportPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dropdowns, setDropdowns] = useState({ brands: [] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [renewTargetId, setRenewTargetId] = useState(null);
  const [detailState, setDetailState] = useState({ id: null, tab: 'overview' });
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    productName: '',
    brand: 'GRUNDFOS',
    model: '',
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    installationDate: '',
    warrantyStart: new Date().toISOString().split('T')[0],
    warrantyEnd: ''
  });

  useEffect(() => {
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, []);

  const fetchItems = async (pageOverride) => {
    setLoading(true);
    try {
      const res = await api.getWarranties({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter
      });
      setItems(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
  }, [search, statusFilter, pagination.limit]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) {
      await api.updateWarranty(editing.id, form);
    } else {
      await api.createWarranty(form);
    }
    setModalOpen(false);
    fetchItems();
  };

  const columns = [
    { key: 'warrantyId', label: 'Warranty ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.warrantyId}</span> },
    { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold">{r.customerName}</span> },
    { key: 'productName', label: 'Product' },
    { key: 'brand', label: 'Brand' },
    { key: 'model', label: 'Model', render: (r) => r.model || '—' },
    { key: 'serialNumber', label: 'Serial No', render: (r) => <span className="font-mono">{r.serialNumber}</span> },
    { key: 'purchaseDate', label: 'Purchase Date', render: (r) => formatDate(r.purchaseDate) },
    { key: 'warrantyStart', label: 'Start', render: (r) => formatDate(r.warrantyStart) },
    { key: 'warrantyEnd', label: 'End', render: (r) => formatDate(r.warrantyEnd) },
    {
      key: 'daysLeft',
      label: 'Days Left',
      render: (r) => {
        if (!r.warrantyEnd || Number.isNaN(new Date(r.warrantyEnd).getTime())) return '—';
        const d = Math.ceil((new Date(r.warrantyEnd).getTime() - Date.now()) / 86400000);
        return d < 0 ? `${Math.abs(d)}d ago` : `${d}d`;
      }
    },
    { key: 'warrantyStatus', label: 'Status', render: (r) => <StatusBadge status={r.warrantyStatus} /> }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Warranty Report &amp; Management</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Verified equipment warranties — active, expiring within 30 days, and expired records.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Active', 'Expiring Soon', 'Expired'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              statusFilter === tab
                ? 'bg-[#6255F5] text-white'
                : 'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B] dark:text-[#A1A4B3]'
            }`}
          >
            {tab === 'All' ? 'All Warranties' : `${tab}`}
          </button>
        ))}
      </div>

      <DataTable
        title="Warranties"
        columns={columns}
        data={items}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => fetchItems(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search warranty ID, customer, product, serial no..."
        onEdit={(r) => {
          setEditing(r);
          setForm({
            customerName: r.customerName,
            phone: r.phone || '',
            productName: r.productName,
            brand: r.brand,
            model: r.model || '',
            serialNumber: r.serialNumber,
            purchaseDate: formatInputDate(r.purchaseDate),
            installationDate: formatInputDate(r.installationDate),
            warrantyStart: formatInputDate(r.warrantyStart),
            warrantyEnd: formatInputDate(r.warrantyEnd)
          });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          await api.deleteWarranty(r.id);
          fetchItems();
        }}
        exportFilename="tps-warranty-report"
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm({
                customerName: '',
                phone: '',
                productName: '',
                brand: dropdowns.brands?.[0]?.name || 'GRUNDFOS',
                model: '',
                serialNumber: '',
                purchaseDate: new Date().toISOString().split('T')[0],
                installationDate: '',
                warrantyStart: new Date().toISOString().split('T')[0],
                warrantyEnd: ''
              });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Register Warranty
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Warranty' : 'Register Equipment Warranty'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Product Name *</label><input required className={inputCls} value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Brand *</label>
              <CustomSelect required value={form.brand} onChange={(val) => setForm({ ...form, brand: val })} options={(dropdowns.brands || []).map((b) => b.name)} />
            </div>
            <div><label className={labelCls}>Model</label><input className={inputCls} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
            <div><label className={labelCls}>Serial Number *</label><input required className={inputCls} value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} /></div>
            <div><label className={labelCls}>Purchase Date *</label><input type="date" required className={inputCls} value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} /></div>
            <div><label className={labelCls}>Installation Date</label><input type="date" className={inputCls} value={form.installationDate} onChange={(e) => setForm({ ...form, installationDate: e.target.value })} /></div>
            <div><label className={labelCls}>Warranty Start *</label><input type="date" required className={inputCls} value={form.warrantyStart} onChange={(e) => setForm({ ...form, warrantyStart: e.target.value })} /></div>
            <div><label className={labelCls}>Warranty End *</label><input type="date" required className={inputCls} value={form.warrantyEnd} onChange={(e) => setForm({ ...form, warrantyEnd: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Warranty</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function AmcReportPage() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [renewTargetId, setRenewTargetId] = useState(null);
  const [detailState, setDetailState] = useState({ id: null, tab: 'overview' });
  const [form, setForm] = useState({
    agreementNumber: '',
    customerName: '',
    phone: '',
    productName: '',
    brand: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    contractAmount: 0,
    serviceFrequency: 'Quarterly',
    nextMaintenanceDate: ''
  });

  const fetchItems = async (pageOverride) => {
    setLoading(true);
    try {
      const res = await api.getAmcs({
        page: pageOverride ?? pagination.page,
        limit: pagination.limit,
        search,
        status: statusFilter
      });
      setItems(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
  }, [search, statusFilter, pagination.limit]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate || form.endDate <= form.startDate) {
      setFormError('AMC End Date must be after AMC Start Date.');
      return;
    }
    const maintErr = validateNextMaintenanceDate({
      nextMaintenanceDate: form.nextMaintenanceDate,
      startDate: form.startDate,
      endDate: form.endDate
    });
    if (maintErr) {
      setFormError(maintErr);
      return;
    }
    setFormError('');
    try {
      if (editing) {
        await api.updateAmc(editing.id, form);
      } else {
        await api.createAmc(form);
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Failed to save AMC contract.');
    }
  };

  const columns = [
    { key: 'agreementNumber', label: 'Agreement No', mandatory: true, render: (r) => <span className="font-bold text-[#6255F5]">{r.agreementNumber}</span> },
    { key: 'customerName', label: 'Customer', mandatory: true, render: (r) => <span className="font-semibold">{r.customerName}</span> },
    { key: 'productName', label: 'Product' },
    { key: 'brand', label: 'Brand', render: (r) => r.brand || '—' },
    { key: 'model', label: 'Model', render: (r) => r.model || '—' },
    { key: 'serialNumber', label: 'Serial No', render: (r) => (r.serialNumber ? <span className="font-mono">{r.serialNumber}</span> : '—') },
    { key: 'warrantyEndDate', label: 'Warranty End', render: (r) => (r.warrantyEndDate ? formatDate(r.warrantyEndDate) : '—') },
    { key: 'startDate', label: 'AMC Start', render: (r) => formatDate(r.startDate) },
    { key: 'endDate', label: 'AMC End', render: (r) => formatDate(r.endDate) },
    {
      key: 'daysRemaining',
      label: 'Days Remaining',
      render: (r) => {
        if (r.daysRemaining === null || r.daysRemaining === undefined) return '—';
        if (r.daysRemaining < 0) return <span className="font-semibold text-red-600">{Math.abs(r.daysRemaining)}d overdue</span>;
        return (
          <span className={`font-semibold ${r.daysRemaining <= 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {r.daysRemaining}d
          </span>
        );
      }
    },
    { key: 'contractAmount', label: 'AMC Amount', render: (r) => <span className="font-semibold">{formatCurrency(r.totalPayable || r.contractAmount)}</span> },
    { key: 'paymentStatus', label: 'Payment Status', render: (r) => <StatusBadge status={r.paymentStatus || 'Pending'} /> },
    { key: 'serviceFrequency', label: 'Frequency' },
    {
      key: 'nextMaintenanceDate',
      label: 'Next Maintenance',
      render: (r) =>
        r.nextMaintenanceDate ? (
          <div className="space-y-0.5">
            <div>{formatDate(r.nextMaintenanceDate)}</div>
            {r.maintenanceStatus && r.maintenanceStatus !== 'Not Scheduled' && (
              <StatusBadge status={r.maintenanceStatus} />
            )}
          </div>
        ) : (
          '—'
        )
    },
    { key: 'assignedEmployeeName', label: 'Technician', render: (r) => r.assignedEmployeeName || 'Unassigned' },
    { key: 'amcStatus', label: 'AMC Status', mandatory: true, render: (r) => <StatusBadge status={r.amcStatus} /> }
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">AMC Contracts &amp; Expiry Report</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Monitor Annual Maintenance Contracts — upcoming, active agreements, expiring soon, and renewals with payment verification.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Upcoming', 'Active', 'Expiring Soon', 'Expired'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              statusFilter === tab
                ? 'bg-[#6255F5] text-white'
                : 'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B] dark:text-[#A1A4B3]'
            }`}
          >
            {tab === 'All' ? 'All AMCs' : tab}
          </button>
        ))}
      </div>

      <DataTable
        title="AMC Contracts"
        tableKey="amc-contracts-report"
        columns={columns}
        data={items}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => fetchItems(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search agreement no, customer, product, serial no..."
        onView={(r) => setDetailState({ id: r.id, tab: 'overview' })}
        onEdit={(r) => {
          setEditing(r);
          setFormError('');
          setForm({
            agreementNumber: r.agreementNumber,
            customerName: r.customerName,
            phone: r.phone || '',
            productName: r.productName,
            brand: r.brand || '',
            startDate: formatInputDate(r.startDate),
            endDate: formatInputDate(r.endDate),
            contractAmount: r.contractAmount || 0,
            serviceFrequency: r.serviceFrequency || 'Quarterly',
            nextMaintenanceDate: formatInputDate(r.nextMaintenanceDate)
          });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          await api.deleteAmc(r.id);
          fetchItems();
        }}
        extraRowActions={[
          {
            label: 'Renew',
            tooltip: 'Renew',
            icon: RefreshCw,
            onClick: (r) => setRenewTargetId(r.id)
          },
          {
            label: 'Payment History',
            tooltip: 'Payment History',
            icon: CreditCard,
            onClick: (r) => setDetailState({ id: r.id, tab: 'payments' })
          }
        ]}
        exportFilename="tps-amc-report"
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormError('');
              const startStr = getIstTodayKey();
              const endDt = new Date(`${startStr}T00:00:00Z`);
              endDt.setUTCFullYear(endDt.getUTCFullYear() + 1);
              endDt.setUTCDate(endDt.getUTCDate() - 1);
              const endStr = endDt.toISOString().slice(0, 10);
              setForm({
                agreementNumber: '',
                customerName: '',
                phone: '',
                productName: '',
                brand: '',
                startDate: startStr,
                endDate: endStr,
                contractAmount: 0,
                serviceFrequency: 'Quarterly',
                nextMaintenanceDate: calculateNextMaintenanceDate({
                  startDate: startStr,
                  endDate: endStr,
                  serviceFrequency: 'Quarterly'
                })
              });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add AMC Contract
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit AMC Contract' : 'Create AMC Contract'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Agreement Number (auto if blank)</label><input className={inputCls} value={form.agreementNumber} onChange={(e) => setForm({ ...form, agreementNumber: e.target.value })} /></div>
            <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Product Name *</label><input required className={inputCls} value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Start Date *</label>
              <input
                type="date"
                required
                className={inputCls}
                value={form.startDate}
                onChange={(e) => {
                  const startDate = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    startDate,
                    nextMaintenanceDate: calculateNextMaintenanceDate({
                      startDate,
                      endDate: prev.endDate,
                      serviceFrequency: prev.serviceFrequency
                    })
                  }));
                }}
              />
            </div>
            <div>
              <label className={labelCls}>End Date *</label>
              <input
                type="date"
                required
                className={inputCls}
                value={form.endDate}
                onChange={(e) => {
                  const endDate = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    endDate,
                    nextMaintenanceDate: calculateNextMaintenanceDate({
                      startDate: prev.startDate,
                      endDate,
                      serviceFrequency: prev.serviceFrequency
                    })
                  }));
                }}
              />
            </div>
            <div><label className={labelCls}>Contract Amount (₹)</label><input type="number" min="0" className={inputCls} value={form.contractAmount} onChange={(e) => setForm({ ...form, contractAmount: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Service Frequency</label>
              <CustomSelect
                searchable={false}
                value={form.serviceFrequency}
                onChange={(val) =>
                  setForm((prev) => ({
                    ...prev,
                    serviceFrequency: val,
                    nextMaintenanceDate: calculateNextMaintenanceDate({
                      startDate: prev.startDate,
                      endDate: prev.endDate,
                      serviceFrequency: val
                    })
                  }))
                }
                options={['Monthly', 'Quarterly', 'Half-Yearly', 'Annual']}
              />
            </div>
            <div>
              <label className={labelCls}>Next Maintenance Date</label>
              <input
                type="date"
                min={form.startDate && form.startDate > getIstTodayKey() ? form.startDate : getIstTodayKey()}
                max={form.endDate || undefined}
                className={inputCls}
                value={form.nextMaintenanceDate}
                onChange={(e) => setForm({ ...form, nextMaintenanceDate: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save AMC</button>
          </div>
        </form>
      </AdminModal>

      <AmcRenewalModal
        isOpen={Boolean(renewTargetId)}
        amcId={renewTargetId}
        onClose={() => setRenewTargetId(null)}
        onRenewed={() => fetchItems()}
      />

      <AmcDetailModal
        isOpen={Boolean(detailState.id)}
        amcId={detailState.id}
        initialTab={detailState.tab}
        onClose={() => setDetailState({ id: null, tab: 'overview' })}
        onUpdated={() => fetchItems()}
      />
    </div>
  );
}

export function LeadStatusReportPage() {
  const [report, setReport] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    api.getReport('leads', { status: statusFilter }).then(setReport).catch(() => {});
  }, [statusFilter]);

  const records = report?.records || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Lead Status Report</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Stage-by-stage breakdown of sales enquiries and conversion rate.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${cardCls} p-4`}>
          <div className="text-xs text-[#64748B]">Total Leads</div>
          <div className="font-heading font-bold text-2xl mt-1">{report?.summary?.totalLeads ?? 0}</div>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="text-xs text-[#64748B]">Converted</div>
          <div className="font-heading font-bold text-2xl mt-1 text-emerald-600">{report?.summary?.converted ?? 0}</div>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="text-xs text-[#64748B]">Conversion Rate</div>
          <div className="font-heading font-bold text-2xl mt-1 text-[#6255F5]">{report?.summary?.conversionRate ?? 0}%</div>
        </div>
        <div className={`${cardCls} p-4`}>
          <div className="text-xs text-[#64748B]">Pipeline Value</div>
          <div className="font-heading font-bold text-2xl mt-1">{formatCurrency(report?.summary?.pipelineValue ?? 0)}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'New', 'Contacted', 'Interested', 'Quotation Sent', 'Negotiation', 'Converted', 'Lost'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              statusFilter === st
                ? 'bg-[#6255F5] text-white'
                : 'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <DataTable
        title="Lead Status Records"
        data={records}
        exportFilename="tps-lead-status-report"
        columns={[
          { key: 'leadId', label: 'Lead ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.leadId}</span> },
          { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold">{r.customerName}</span> },
          { key: 'phone', label: 'Phone' },
          { key: 'brand', label: 'Brand' },
          { key: 'leadSource', label: 'Source' },
          { key: 'estimatedValue', label: 'Est. Value', render: (r) => formatCurrency(r.estimatedValue) },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'createdAt', label: 'Created', render: (r) => formatDate(r.createdAt) }
        ]}
      />
    </div>
  );
}
