import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Plus } from 'lucide-react';
import { api } from '../../services/api';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatDate, formatCurrency, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const TABS = [
  'Overview',
  'Personal Details',
  'Products',
  'Service History',
  'Warranty',
  'AMC',
  'Follow-ups',
  'Notes'
];

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [dropdowns, setDropdowns] = useState({ brands: [], products: [] });

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [prodForm, setProdForm] = useState({ productName: '', brand: '', model: '', serialNumber: '', installationDate: '' });
  const [noteText, setNoteText] = useState('');
  const [editForm, setEditForm] = useState({});

  const loadCustomer = async () => {
    setLoading(true);
    try {
      const data = await api.getCustomer(id);
      setCustomer(data);
      setEditForm({
        name: data.name,
        phone: data.phone,
        altPhone: data.altPhone || '',
        email: data.email || '',
        address: data.address || '',
        city: data.city || 'Salem',
        pincode: data.pincode || '',
        customerType: data.customerType || 'Residential',
        gstNumber: data.gstNumber || '',
        status: data.status || 'Active'
      });
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomer();
    api.getMasterDropdowns().then((d) => setDropdowns(d || {})).catch(() => {});
  }, [id]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      await api.updateCustomer(customer.id, editForm);
      toast.success('Customer profile updated');
      loadCustomer();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update customer profile');
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await api.addCustomerProduct(customer.id, prodForm);
    setProductModalOpen(false);
    setProdForm({ productName: '', brand: '', model: '', serialNumber: '', installationDate: '' });
    loadCustomer();
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await api.addCustomerNote(customer.id, noteText.trim());
    setNoteText('');
    loadCustomer();
  };

  if (loading) return <div className="p-8 text-xs text-[#64748B]">Loading customer profile...</div>;
  if (!customer) return <div className="p-8 text-sm font-semibold">Customer not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/admin/customers')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Customers</span>
          </button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-heading font-bold text-2xl text-[#172B45] dark:text-[#F5F6FA]">
              {customer.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] text-xs font-bold">
              {customer.customerId}
            </span>
            <StatusBadge status={customer.status} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-[#A1A4B3]">
            <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {customer.phone}</span>
            {customer.email && <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {customer.email}</span>}
            <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {customer.city}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E5EAF2] dark:border-[#30313D]">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'bg-[#6255F5] dark:bg-[#7185FF] text-white'
                : 'text-[#64748B] dark:text-[#A1A4B3] hover:bg-white dark:hover:bg-[#1D1E26]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Owned Products', val: customer.ownedProducts?.length || 0 },
            { label: 'Service Enquiries', val: customer.serviceEnquiries?.length || 0 },
            { label: 'Completed Services', val: customer.serviceRecords?.length || 0 },
            { label: 'Active Warranties / AMC', val: (customer.warranties?.length || 0) + (customer.amcContracts?.length || 0) }
          ].map((s) => (
            <div key={s.label} className={`${cardCls} p-5`}>
              <div className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{s.label}</div>
              <div className="font-heading font-bold text-3xl mt-1">{s.val}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Personal Details' && (
        <form onSubmit={handleSaveDetails} className={`${cardCls} p-6 space-y-4 max-w-3xl`}>
          <h3 className="font-heading font-bold text-base">Edit Personal &amp; Address Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Name</label><input className={inputCls} value={editForm.name || ''} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={editForm.phone || ''} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={editForm.email || ''} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></div>
            <div><label className={labelCls}>Customer Type</label><input className={inputCls} value={editForm.customerType || ''} onChange={(e) => setEditForm({ ...editForm, customerType: e.target.value })} /></div>
            <div><label className={labelCls}>City</label><input className={inputCls} value={editForm.city || ''} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} /></div>
            <div><label className={labelCls}>PIN Code</label><input className={inputCls} value={editForm.pincode || ''} onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Address</label><textarea rows={2} className={inputCls} value={editForm.address || ''} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} /></div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Changes</button>
        </form>
      )}

      {activeTab === 'Products' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-base">Installed / Owned Products</h3>
            <button
              type="button"
              onClick={() => setProductModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[11px] uppercase text-[#64748B]">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Brand</th>
                  <th className="py-2.5 pr-4">Model</th>
                  <th className="py-2.5 pr-4">Serial No</th>
                  <th className="py-2.5">Installed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {(customer.ownedProducts || []).map((p, i) => (
                  <tr key={p._id || i}>
                    <td className="py-3 pr-4 font-semibold">{p.productName}</td>
                    <td className="py-3 pr-4">{p.brand || '—'}</td>
                    <td className="py-3 pr-4">{p.model || '—'}</td>
                    <td className="py-3 pr-4 font-mono">{p.serialNumber || '—'}</td>
                    <td className="py-3">{formatDate(p.installationDate)}</td>
                  </tr>
                ))}
                {(customer.ownedProducts || []).length === 0 && (
                  <tr><td colSpan={5} className="py-6 text-center text-[#64748B]">No products linked yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Service History' && (
        <div className={`${cardCls} p-5 space-y-3`}>
          <h3 className="font-heading font-bold text-base">Service History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[11px] uppercase text-[#64748B]">
                  <th className="py-2.5 pr-4">Service ID</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Product / Brand</th>
                  <th className="py-2.5 pr-4">Work Performed</th>
                  <th className="py-2.5 pr-4">Technician</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {(customer.serviceRecords || []).map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-semibold text-[#6255F5]">{r.serviceId}</td>
                    <td className="py-3 pr-4">{formatDate(r.serviceDate)}</td>
                    <td className="py-3 pr-4">{r.productName || r.brand}</td>
                    <td className="py-3 pr-4 max-w-xs">{r.workPerformed}</td>
                    <td className="py-3 pr-4">{r.technicianName || '—'}</td>
                    <td className="py-3 pr-4 font-semibold">{formatCurrency(r.totalCharges)}</td>
                    <td className="py-3"><StatusBadge status={r.paymentStatus} /></td>
                  </tr>
                ))}
                {(customer.serviceRecords || []).length === 0 && (
                  <tr><td colSpan={7} className="py-6 text-center text-[#64748B]">No completed service records yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'Warranty' && (
        <div className={`${cardCls} p-5 space-y-3`}>
          <h3 className="font-heading font-bold text-base">Warranty Records</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[11px] uppercase text-[#64748B]">
                  <th className="py-2.5 pr-4">Warranty ID</th>
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Serial No</th>
                  <th className="py-2.5 pr-4">Start</th>
                  <th className="py-2.5 pr-4">End</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {(customer.warranties || []).map((w) => (
                  <tr key={w.id}>
                    <td className="py-3 pr-4 font-semibold">{w.warrantyId}</td>
                    <td className="py-3 pr-4">{w.productName} ({w.brand})</td>
                    <td className="py-3 pr-4 font-mono">{w.serialNumber}</td>
                    <td className="py-3 pr-4">{formatDate(w.warrantyStart)}</td>
                    <td className="py-3 pr-4">{formatDate(w.warrantyEnd)}</td>
                    <td className="py-3"><StatusBadge status={w.warrantyStatus} /></td>
                  </tr>
                ))}
                {(customer.warranties || []).length === 0 && (
                  <tr><td colSpan={6} className="py-6 text-center text-[#64748B]">No warranties registered.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'AMC' && (
        <div className={`${cardCls} p-5 space-y-4`}>
          <h3 className="font-heading font-bold text-base">AMC Contracts</h3>
          {(customer.amcContracts || []).length === 0 ? (
            <div className="py-8 text-center text-xs text-[#64748B]">No AMC contracts found for this customer.</div>
          ) : (
            <div className="space-y-3">
              {(customer.amcContracts || []).map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#6255F5] text-sm">{a.agreementNumber}</span>
                      <span className="ms-2 font-semibold text-[#172B45] dark:text-[#F5F6FA]">{a.productName}</span>
                      {a.brand && <span className="ms-1 text-[#64748B]">({a.brand})</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.paymentStatus || 'Pending'} />
                      <StatusBadge status={a.amcStatus} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-[11px]">
                    <div><span className="text-[#64748B]">Serial No:</span> <strong className="font-mono">{a.serialNumber || '—'}</strong></div>
                    <div><span className="text-[#64748B]">Period:</span> <strong>{formatDate(a.startDate)} - {formatDate(a.endDate)}</strong></div>
                    <div><span className="text-[#64748B]">Remaining:</span> <strong>{a.daysRemaining ?? '—'} day(s)</strong></div>
                    <div>
                      <span className="text-[#64748B]">Next Visit:</span>{' '}
                      <strong>{a.nextMaintenanceDate ? formatDate(a.nextMaintenanceDate) : '—'}</strong>
                      {a.maintenanceStatus && a.maintenanceStatus !== 'Not Scheduled' && (
                        <span className="ms-1.5 inline-block"><StatusBadge status={a.maintenanceStatus} /></span>
                      )}
                    </div>
                    <div><span className="text-[#64748B]">Amount:</span> <strong>{formatCurrency(a.totalPayable || a.contractAmount)}</strong></div>
                  </div>
                  {(a.renewalHistory || []).length > 0 && (
                    <div className="pt-2 border-t border-[#E5EAF2] dark:border-[#30313D]">
                      <div className="text-[10px] font-bold uppercase text-[#64748B] mb-1">Renewal History ({a.renewalHistory.length})</div>
                      <div className="space-y-1">
                        {a.renewalHistory.slice().reverse().map((h, idx) => (
                          <div key={idx} className="text-[11px] text-[#64748B] flex flex-wrap justify-between gap-2">
                            <span>{formatDate(h.newStartDate)} to {formatDate(h.newEndDate)} · {formatCurrency(h.totalPayable || h.renewalAmount)} ({h.paymentStatus || 'Recorded'})</span>
                            <span>{formatDate(h.renewedAt)} by {h.renewedByName || 'Admin'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'Follow-ups' && (
        <div className={`${cardCls} p-5 space-y-3`}>
          <h3 className="font-heading font-bold text-base">Follow-ups</h3>
          <div className="space-y-2.5">
            {(customer.followUps || []).map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold">{f.category} · {f.followUpType}</div>
                  <div className="text-[#64748B] dark:text-[#A1A4B3]">{f.notes}</div>
                </div>
                <div className="text-right space-y-1">
                  <div>{formatDate(f.followUpDate)}</div>
                  <StatusBadge status={f.status} />
                </div>
              </div>
            ))}
            {(customer.followUps || []).length === 0 && (
              <p className="text-xs text-[#64748B]">No follow-ups recorded.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'Notes' && (
        <div className={`${cardCls} p-5 space-y-4 max-w-2xl`}>
          <h3 className="font-heading font-bold text-base">Customer Notes</h3>
          <form onSubmit={handleAddNote} className="flex gap-2">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add note about customer site or preference..."
              className={inputCls}
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold shrink-0">
              Add
            </button>
          </form>
          <div className="space-y-2">
            {(customer.notesList || []).map((n, i) => (
              <div key={n._id || i} className="p-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs">
                <p>{n.text}</p>
                <span className="text-[10px] text-[#64748B]">{n.addedBy} · {formatDate(n.createdAt, true)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminModal isOpen={productModalOpen} onClose={() => setProductModalOpen(false)} title="Add Customer Equipment">
        <form onSubmit={handleAddProduct} className="space-y-3.5">
          <div>
            <label className={labelCls}>Product Name *</label>
            <input required className={inputCls} value={prodForm.productName} onChange={(e) => setProdForm({ ...prodForm, productName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Brand</label>
              <CustomSelect
                clearable
                placeholder="Select Brand"
                value={prodForm.brand}
                onChange={(val) => setProdForm({ ...prodForm, brand: val })}
                options={[{ value: '', label: 'Select Brand' }, ...(dropdowns.brands || []).map((b) => ({ value: b.name, label: b.name }))]}
              />
            </div>
            <div>
              <label className={labelCls}>Model</label>
              <input className={inputCls} value={prodForm.model} onChange={(e) => setProdForm({ ...prodForm, model: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Serial Number</label>
              <input className={inputCls} value={prodForm.serialNumber} onChange={(e) => setProdForm({ ...prodForm, serialNumber: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Installation Date</label>
              <input type="date" className={inputCls} value={prodForm.installationDate} onChange={(e) => setProdForm({ ...prodForm, installationDate: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setProductModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">Save Equipment</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
