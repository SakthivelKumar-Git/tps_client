import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, AlertTriangle, Calendar, ShieldCheck, CreditCard, User, Wrench } from 'lucide-react';
import { AdminModal } from './AdminModal';
import CustomSelect from './CustomSelect';
import StatusBadge from './StatusBadge';
import { useToast } from './FeedbackModals';
import { api } from '../../services/api';
import {
  calculateNextMaintenanceDate,
  formatCurrency,
  formatDate,
  formatInputDate,
  getIstTodayKey,
  inputCls,
  labelCls,
  validateNextMaintenanceDate
} from '../../utils/crmUtils';

const FREQUENCIES = ['Monthly', 'Quarterly', 'Half-Yearly', 'Annual'];
const FREQUENCY_VISITS = { Monthly: 12, Quarterly: 4, 'Half-Yearly': 2, Annual: 1 };
const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque'];
const PAYMENT_STATUSES = ['Paid', 'Partially Paid', 'Pending', 'Failed'];

function addOneDay(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function addOneYearMinusOneDay(startStr) {
  if (!startStr) return '';
  const d = new Date(`${startStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function computeNextVisitDate(startStr, endStr, freq) {
  return calculateNextMaintenanceDate({
    startDate: startStr,
    endDate: endStr,
    serviceFrequency: freq
  });
}

export default function AmcRenewalModal({ isOpen, amcId, onClose, onRenewed }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const [error, setError] = useState('');
  const [record, setRecord] = useState(null);
  const [technicians, setTechnicians] = useState([]);

  const [form, setForm] = useState({
    agreementNumber: '',
    customerName: '',
    phone: '',
    productName: '',
    brand: '',
    model: '',
    serialNumber: '',
    newStartDate: '',
    newEndDate: '',
    serviceFrequency: 'Quarterly',
    scheduledVisits: 4,
    nextMaintenanceDate: '',
    assignedTechnician: '',
    contractAmount: 0,
    discount: 0,
    gstAmount: 0,
    amountReceived: 0,
    paymentMethod: 'UPI',
    paymentDate: new Date().toISOString().slice(0, 10),
    transactionReference: '',
    paymentStatus: 'Pending',
    paymentNotes: '',
    terms: '',
    notes: ''
  });

  useEffect(() => {
    if (!isOpen || !amcId) return;
    let active = true;
    setLoading(true);
    setConfirmStep(false);
    setError('');

    api
      .getAmcById(amcId)
      .then((data) => {
        if (!active || !data) return;
        setRecord(data);
        setTechnicians(data.technicians || []);

        const prevEnd = formatInputDate(data.endDate);
        const suggestedFromPrev = prevEnd ? addOneDay(prevEnd) : new Date().toISOString().slice(0, 10);
        const warEnd = formatInputDate(data.warrantyEndDate);
        const defaultStart =
          data.suggestedStartDate && (!prevEnd || data.suggestedStartDate > suggestedFromPrev)
            ? data.suggestedStartDate
            : suggestedFromPrev;
        const defaultEnd = addOneYearMinusOneDay(defaultStart);
        const freq = data.serviceFrequency || 'Quarterly';

        setForm({
          agreementNumber: data.agreementNumber || '',
          customerName: data.customerName || '',
          phone: data.phone || '',
          productName: data.productName || '',
          brand: data.brand || '',
          model: data.model || '',
          serialNumber: data.serialNumber || '',
          newStartDate: defaultStart,
          newEndDate: defaultEnd,
          serviceFrequency: freq,
          scheduledVisits: data.scheduledVisits || FREQUENCY_VISITS[freq] || 4,
          nextMaintenanceDate: computeNextVisitDate(defaultStart, defaultEnd, freq),
          assignedTechnician: data.assignedEmployee || '',
          contractAmount: Number(data.contractAmount || 0),
          discount: 0,
          gstAmount: 0,
          amountReceived: 0,
          paymentMethod: 'UPI',
          paymentDate: new Date().toISOString().slice(0, 10),
          transactionReference: '',
          paymentStatus: 'Pending',
          paymentNotes: '',
          terms: '',
          notes: data.notes || ''
        });
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Failed to load AMC contract details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, amcId]);

  const financials = useMemo(() => {
    const base = Math.max(0, Number(form.contractAmount || 0));
    const disc = Math.max(0, Number(form.discount || 0));
    const gst = Math.max(0, Number(form.gstAmount || 0));
    const finalPayable = Math.max(0, Math.round((base - disc + gst) * 100) / 100);
    const received = Math.max(0, Number(form.amountReceived || 0));
    const balance = Math.max(0, Math.round((finalPayable - received) * 100) / 100);
    return { base, disc, gst, finalPayable, received, balance };
  }, [form.contractAmount, form.discount, form.gstAmount, form.amountReceived]);

  const validateForm = () => {
    if (!form.customerName.trim() || !form.productName.trim()) {
      return 'Customer name and product name are required.';
    }
    if (!form.newStartDate || !form.newEndDate) {
      return 'New AMC start and end dates are required.';
    }
    if (form.newEndDate <= form.newStartDate) {
      return 'New AMC end date must be after start date.';
    }
    const maintErr = validateNextMaintenanceDate({
      nextMaintenanceDate: form.nextMaintenanceDate,
      startDate: form.newStartDate,
      endDate: form.newEndDate
    });
    if (maintErr) return maintErr;
    if (financials.disc > financials.base) {
      return 'Discount cannot exceed the AMC amount.';
    }
    if (financials.received > financials.finalPayable) {
      return 'Amount received cannot exceed the final payable amount.';
    }
    if (form.paymentStatus === 'Paid' && financials.received < financials.finalPayable) {
      return 'Payment status cannot be Paid when received amount is less than final payable.';
    }
    if (
      form.paymentStatus === 'Partially Paid' &&
      (financials.received <= 0 || financials.received >= financials.finalPayable)
    ) {
      return 'Partially Paid requires received amount greater than 0 and less than final payable.';
    }
    if ((form.paymentStatus === 'Pending' || form.paymentStatus === 'Failed') && financials.received > 0) {
      return `Amount received must be 0 when payment status is ${form.paymentStatus}.`;
    }
    return '';
  };

  const handleReview = (e) => {
    e.preventDefault();
    const msg = validateForm();
    if (msg) {
      setError(msg);
      return;
    }
    setError('');
    setConfirmStep(true);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.renewAmc(amcId, {
        ...form,
        contractAmount: financials.base,
        discount: financials.disc,
        gstAmount: financials.gst,
        amountReceived: financials.received
      });
      toast.success(res?.message || 'AMC contract renewed successfully.');
      onRenewed?.(res);
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to renew AMC contract.';
      setError(msg);
      setConfirmStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={confirmStep ? 'Confirm AMC Renewal & Payment' : `Renew AMC Contract — ${record?.agreementNumber || ''}`}
      subtitle="Review customer, warranty, contract terms, and verified payment details before saving"
      maxWidth="max-w-4xl"
    >
      {loading ? (
        <div className="py-12 text-center text-xs text-[#64748B]">Loading AMC contract &amp; customer details...</div>
      ) : !record ? (
        <div className="py-8 text-center text-xs text-red-600">{error || 'Unable to load AMC contract.'}</div>
      ) : confirmStep ? (
        <div className="space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B] mb-1">Customer &amp; Equipment</div>
              <div className="font-semibold text-sm">{form.customerName}</div>
              <div className="text-[#64748B]">{form.phone || 'N/A'} {record.customerCode ? `· ${record.customerCode}` : ''}</div>
              <div className="mt-1 font-medium">{form.productName} {form.brand ? `(${form.brand})` : ''}</div>
              {form.serialNumber && <div className="font-mono text-[11px] text-[#64748B]">S/N: {form.serialNumber}</div>}
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#64748B] mb-1">Renewal Contract Period</div>
              <div className="font-semibold text-sm text-[#6255F5]">{form.agreementNumber}</div>
              <div>New Period: <strong>{formatDate(form.newStartDate)}</strong> to <strong>{formatDate(form.newEndDate)}</strong></div>
              <div>Frequency: <strong>{form.serviceFrequency}</strong> ({form.scheduledVisits} visits)</div>
              <div>Next Visit: <strong>{form.nextMaintenanceDate ? formatDate(form.nextMaintenanceDate) : 'Not set'}</strong></div>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] space-y-2">
            <div className="text-[10px] font-bold uppercase text-[#64748B]">Payment Verification Summary</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><div className="text-[#64748B]">Total Payable</div><div className="font-bold text-sm">{formatCurrency(financials.finalPayable)}</div></div>
              <div><div className="text-[#64748B]">Amount Received</div><div className="font-bold text-sm text-emerald-600">{formatCurrency(financials.received)}</div></div>
              <div><div className="text-[#64748B]">Outstanding Balance</div><div className="font-bold text-sm text-amber-600">{formatCurrency(financials.balance)}</div></div>
              <div><div className="text-[#64748B]">Payment Status</div><div className="mt-0.5"><StatusBadge status={form.paymentStatus} /></div></div>
            </div>
            <div className="text-[11px] text-[#64748B] pt-1">
              Method: <strong>{form.paymentMethod}</strong> · Date: <strong>{formatDate(form.paymentDate)}</strong>
              {form.transactionReference ? ` · Ref: ${form.transactionReference}` : ''}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={() => setConfirmStep(false)} disabled={submitting} className="px-4 py-2 rounded-xl border text-xs font-semibold">
              Back to Edit
            </button>
            <button
              type="button"
              onClick={handleConfirmSubmit}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5246e5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Saving Renewal...' : 'Confirm & Save Renewal'}</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleReview} className="space-y-5 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* A. Customer Information */}
          <div className="p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] space-y-3">
            <div className="flex items-center gap-2 font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">
              <User className="w-3.5 h-3.5" /> A. Customer Information
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label className={labelCls}>Customer Name *</label><input required className={inputCls} value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></div>
              <div><label className={labelCls}>Customer ID</label><input disabled className={`${inputCls} opacity-75`} value={record.customerCode || '—'} /></div>
              <div><label className={labelCls}>Phone Number</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><label className={labelCls}>Email</label><input disabled className={`${inputCls} opacity-75`} value={record.customerEmail || '—'} /></div>
              <div><label className={labelCls}>Customer Type</label><input disabled className={`${inputCls} opacity-75`} value={record.customerType || 'Residential'} /></div>
              <div><label className={labelCls}>Address</label><input disabled className={`${inputCls} opacity-75`} value={record.customerAddress || '—'} /></div>
            </div>
          </div>

          {/* B. Product & Equipment Information (Warranty Read-Only) */}
          <div className="p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">
                <ShieldCheck className="w-3.5 h-3.5" /> B. Product &amp; Equipment (Warranty Preserved)
              </div>
              {record.warrantyStatus && <StatusBadge status={record.warrantyStatus} />}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div><label className={labelCls}>Product Name *</label><input required className={inputCls} value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} /></div>
              <div><label className={labelCls}>Brand</label><input className={inputCls} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
              <div><label className={labelCls}>Model</label><input className={inputCls} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
              <div><label className={labelCls}>Serial Number</label><input className={inputCls} value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} /></div>
              <div><label className={labelCls}>Installation Date</label><input disabled className={`${inputCls} opacity-75`} value={record.installationDate ? formatDate(record.installationDate) : '—'} /></div>
              <div><label className={labelCls}>Warranty Start</label><input disabled className={`${inputCls} opacity-75`} value={record.warrantyStartDate ? formatDate(record.warrantyStartDate) : '—'} /></div>
              <div><label className={labelCls}>Warranty End</label><input disabled className={`${inputCls} opacity-75`} value={record.warrantyEndDate ? formatDate(record.warrantyEndDate) : '—'} /></div>
              <div className="flex items-end">
                {record.suggestedStartDate && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextStart = record.suggestedStartDate;
                      setForm((prev) => {
                        const nextEnd = addOneYearMinusOneDay(nextStart);
                        return {
                          ...prev,
                          newStartDate: nextStart,
                          newEndDate: nextEnd,
                          nextMaintenanceDate: computeNextVisitDate(nextStart, nextEnd, prev.serviceFrequency)
                        };
                      });
                    }}
                    className="w-full py-2 px-2.5 rounded-xl border border-[#6255F5]/40 text-[#6255F5] text-[11px] font-semibold hover:bg-[#6255F5]/10"
                  >
                    Use Warranty End + 1 Day
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* C. AMC Contract Information */}
          <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] space-y-3">
            <div className="flex items-center gap-2 font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">
              <Calendar className="w-3.5 h-3.5" /> C. AMC Contract Information
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div><label className={labelCls}>Agreement Number *</label><input required className={inputCls} value={form.agreementNumber} onChange={(e) => setForm({ ...form, agreementNumber: e.target.value })} /></div>
              <div><label className={labelCls}>Previous Start Date</label><input disabled className={`${inputCls} opacity-75`} value={formatDate(record.startDate)} /></div>
              <div><label className={labelCls}>Previous End Date</label><input disabled className={`${inputCls} opacity-75`} value={formatDate(record.endDate)} /></div>
              <div>
                <label className={labelCls}>New AMC Start Date *</label>
                <input
                  type="date"
                  required
                  className={inputCls}
                  value={form.newStartDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setForm((prev) => {
                      const nextEnd = addOneYearMinusOneDay(nextStart);
                      return {
                        ...prev,
                        newStartDate: nextStart,
                        newEndDate: nextEnd,
                        nextMaintenanceDate: computeNextVisitDate(nextStart, nextEnd, prev.serviceFrequency)
                      };
                    });
                  }}
                />
              </div>
              <div>
                <label className={labelCls}>New AMC End Date *</label>
                <input
                  type="date"
                  required
                  className={inputCls}
                  value={form.newEndDate}
                  onChange={(e) => {
                    const nextEnd = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      newEndDate: nextEnd,
                      nextMaintenanceDate: computeNextVisitDate(prev.newStartDate, nextEnd, prev.serviceFrequency)
                    }));
                  }}
                />
              </div>
              <div>
                <label className={labelCls}>Maintenance Frequency</label>
                <CustomSelect
                  searchable={false}
                  value={form.serviceFrequency}
                  onChange={(val) =>
                    setForm((prev) => ({
                      ...prev,
                      serviceFrequency: val,
                      scheduledVisits: FREQUENCY_VISITS[val] || prev.scheduledVisits,
                      nextMaintenanceDate: computeNextVisitDate(prev.newStartDate, prev.newEndDate, val)
                    }))
                  }
                  options={FREQUENCIES}
                />
              </div>
              <div><label className={labelCls}>Scheduled Visits</label><input type="number" min="1" max="52" className={inputCls} value={form.scheduledVisits} onChange={(e) => setForm({ ...form, scheduledVisits: e.target.value })} /></div>
              <div>
                <label className={labelCls}>Next Maintenance Date</label>
                <input
                  type="date"
                  min={form.newStartDate && form.newStartDate > getIstTodayKey() ? form.newStartDate : getIstTodayKey()}
                  max={form.newEndDate || undefined}
                  className={inputCls}
                  value={form.nextMaintenanceDate}
                  onChange={(e) => setForm({ ...form, nextMaintenanceDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Assigned Technician</label>
                <CustomSelect
                  clearable
                  placeholder="Unassigned"
                  value={form.assignedTechnician}
                  onChange={(val) => setForm({ ...form, assignedTechnician: val })}
                  options={[{ value: '', label: 'Unassigned' }, ...technicians.map((t) => ({ value: t.id, label: `${t.name} (${t.role})` }))]}
                />
              </div>
            </div>
            <div><label className={labelCls}>Contract Terms / Notes</label><textarea rows={2} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </div>

          {/* D. Renewal Payment Information */}
          <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] space-y-3">
            <div className="flex items-center gap-2 font-heading font-bold text-xs uppercase tracking-wider text-[#6255F5]">
              <CreditCard className="w-3.5 h-3.5" /> D. Renewal Payment Information
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div><label className={labelCls}>Total AMC Amount (₹) *</label><input type="number" min="0" required className={inputCls} value={form.contractAmount} onChange={(e) => setForm({ ...form, contractAmount: e.target.value })} /></div>
              <div><label className={labelCls}>Discount (₹)</label><input type="number" min="0" className={inputCls} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} /></div>
              <div><label className={labelCls}>GST Amount (₹)</label><input type="number" min="0" className={inputCls} value={form.gstAmount} onChange={(e) => setForm({ ...form, gstAmount: e.target.value })} /></div>
              <div><label className={labelCls}>Final Payable (₹)</label><input disabled className={`${inputCls} font-bold opacity-85`} value={financials.finalPayable} /></div>

              <div>
                <label className={labelCls}>Amount Received (₹)</label>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={form.amountReceived}
                  onChange={(e) => {
                    const val = Number(e.target.value || 0);
                    let nextStatus = form.paymentStatus;
                    if (val <= 0) nextStatus = 'Pending';
                    else if (val >= financials.finalPayable) nextStatus = 'Paid';
                    else nextStatus = 'Partially Paid';
                    setForm({ ...form, amountReceived: e.target.value, paymentStatus: nextStatus });
                  }}
                />
              </div>
              <div><label className={labelCls}>Balance Amount (₹)</label><input disabled className={`${inputCls} font-bold text-amber-600 opacity-85`} value={financials.balance} /></div>
              <div>
                <label className={labelCls}>Payment Method</label>
                <CustomSelect searchable={false} value={form.paymentMethod} onChange={(val) => setForm({ ...form, paymentMethod: val })} options={PAYMENT_METHODS} />
              </div>
              <div>
                <label className={labelCls}>Payment Status *</label>
                <CustomSelect searchable={false} value={form.paymentStatus} onChange={(val) => setForm({ ...form, paymentStatus: val })} options={PAYMENT_STATUSES} />
              </div>

              <div><label className={labelCls}>Payment Date</label><input type="date" className={inputCls} value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className={labelCls}>Transaction ID / UPI Reference</label><input className={inputCls} placeholder="e.g., UTR / UPI Ref / Cheque No" value={form.transactionReference} onChange={(e) => setForm({ ...form, transactionReference: e.target.value })} /></div>
              <div><label className={labelCls}>Payment Notes</label><input className={inputCls} value={form.paymentNotes} onChange={(e) => setForm({ ...form, paymentNotes: e.target.value })} /></div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
              Review &amp; Confirm Renewal
            </button>
          </div>
        </form>
      )}
    </AdminModal>
  );
}
