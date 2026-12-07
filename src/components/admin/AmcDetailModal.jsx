import React, { useState, useEffect } from 'react';
import { Printer, Plus, CreditCard, History, ShieldCheck } from 'lucide-react';
import { AdminModal } from './AdminModal';
import StatusBadge from './StatusBadge';
import CustomSelect from './CustomSelect';
import { useToast } from './FeedbackModals';
import { api } from '../../services/api';
import { formatCurrency, formatDate, inputCls, labelCls } from '../../utils/crmUtils';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque'];

export default function AmcDetailModal({
  isOpen,
  amcId,
  initialTab = 'overview',
  canEdit = true,
  onClose,
  onUpdated
}) {
  const toast = useToast();
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState(null);
  const [showPayForm, setShowPayForm] = useState(false);
  const [savingPay, setSavingPay] = useState(false);
  const [payForm, setPayForm] = useState({
    amountPaid: 0,
    paymentMethod: 'UPI',
    paymentDate: new Date().toISOString().slice(0, 10),
    transactionReference: '',
    paymentNotes: ''
  });

  const loadRecord = async () => {
    if (!amcId) return;
    setLoading(true);
    try {
      const data = await api.getAmcById(amcId);
      setRecord(data);
      setPayForm((prev) => ({
        ...prev,
        amountPaid: Number(data?.balanceAmount || 0)
      }));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load AMC details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && amcId) {
      setTab(initialTab);
      setShowPayForm(false);
      loadRecord();
    }
  }, [isOpen, amcId, initialTab]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setSavingPay(true);
    try {
      await api.recordAmcPayment(amcId, payForm);
      toast.success('Payment recorded successfully.');
      setShowPayForm(false);
      await loadRecord();
      onUpdated?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to record payment.');
    } finally {
      setSavingPay(false);
    }
  };

  const handlePrintReceipt = (payment) => {
    const win = window.open('', '_blank', 'width=720,height=640');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>AMC Payment Receipt - ${payment.paymentId}</title>
        <style>body{font-family:Arial,sans-serif;padding:32px;color:#172B45}h2{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px}.badge{display:inline-block;padding:4px 10px;border-radius:99px;background:#eef2ff;color:#4f46e5;font-weight:bold;font-size:12px}</style>
        </head>
        <body>
          <h2>True Power Solutions - AMC Payment Receipt</h2>
          <p style="color:#64748b;font-size:13px">Receipt ID: <strong>${payment.paymentId}</strong> · Date: ${formatDate(payment.paymentDate)}</p>
          <table>
            <tr><th>Customer</th><td>${payment.customerName}</td></tr>
            <tr><th>Agreement No</th><td>${payment.agreementNumber}</td></tr>
            <tr><th>Payment Method</th><td>${payment.paymentMethod}</td></tr>
            <tr><th>Transaction Ref</th><td>${payment.transactionReference || 'N/A'}</td></tr>
            <tr><th>Total Payable</th><td>${formatCurrency(payment.finalPayableAmount)}</td></tr>
            <tr><th>Amount Paid</th><td><strong>${formatCurrency(payment.amountPaid)}</strong></td></tr>
            <tr><th>Outstanding Balance</th><td>${formatCurrency(payment.balanceAmount)}</td></tr>
            <tr><th>Payment Status</th><td><span class="badge">${payment.paymentStatus}</span></td></tr>
            <tr><th>Recorded By</th><td>${payment.recordedByName || 'Admin'}</td></tr>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <AdminModal
      isOpen={isOpen}
      onClose={onClose}
      title={record ? `AMC Contract — ${record.agreementNumber}` : 'AMC Contract Details'}
      subtitle={record ? `${record.customerName} · ${record.productName}` : ''}
      maxWidth="max-w-4xl"
    >
      {loading || !record ? (
        <div className="py-10 text-center text-xs text-[#64748B]">Loading AMC contract details...</div>
      ) : (
        <div className="space-y-4 text-xs">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#E5EAF2] dark:border-[#30313D] pb-2.5">
            {[
              { id: 'overview', label: 'Contract & Warranty' },
              { id: 'payments', label: `Payment History (${(record.payments || []).length})` },
              { id: 'renewals', label: `Renewal History (${(record.renewalHistory || []).length})` }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[#6255F5] text-white'
                    : 'bg-[#F4F7FC] dark:bg-[#242530] text-[#64748B] dark:text-[#A1A4B3]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D]">
                <div><div className="text-[#64748B]">AMC Status</div><div className="mt-1"><StatusBadge status={record.amcStatus} /></div></div>
                <div><div className="text-[#64748B]">Payment Status</div><div className="mt-1"><StatusBadge status={record.paymentStatus} /></div></div>
                <div><div className="text-[#64748B]">Start / End</div><div className="font-semibold mt-1">{formatDate(record.startDate)} - {formatDate(record.endDate)}</div></div>
                <div><div className="text-[#64748B]">Days Remaining</div><div className="font-bold mt-1">{record.daysRemaining ?? '—'} day(s)</div></div>
                <div><div className="text-[#64748B]">Contract Amount</div><div className="font-semibold mt-1">{formatCurrency(record.totalPayable || record.contractAmount)}</div></div>
                <div><div className="text-[#64748B]">Paid / Balance</div><div className="font-semibold mt-1">{formatCurrency(record.amountPaid)} / <span className="text-amber-600">{formatCurrency(record.balanceAmount)}</span></div></div>
                <div><div className="text-[#64748B]">Frequency</div><div className="font-semibold mt-1">{record.serviceFrequency} ({record.scheduledVisits || 4} visits)</div></div>
                <div>
                  <div className="text-[#64748B]">Next Maintenance</div>
                  <div className="font-semibold mt-1 flex flex-wrap items-center gap-1.5">
                    <span>{record.nextMaintenanceDate ? formatDate(record.nextMaintenanceDate) : '—'}</span>
                    {record.maintenanceStatus && record.maintenanceStatus !== 'Not Scheduled' && (
                      <StatusBadge status={record.maintenanceStatus} />
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#6255F5] uppercase text-[10px]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Equipment &amp; Separate Warranty Coverage
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div><div className="text-[#64748B]">Product</div><div className="font-semibold">{record.productName}</div></div>
                  <div><div className="text-[#64748B]">Brand / Model</div><div className="font-semibold">{record.brand || '—'} {record.model || ''}</div></div>
                  <div><div className="text-[#64748B]">Serial Number</div><div className="font-mono">{record.serialNumber || '—'}</div></div>
                  <div><div className="text-[#64748B]">Warranty End</div><div className="font-semibold">{record.warrantyEndDate ? formatDate(record.warrantyEndDate) : '—'}</div></div>
                </div>
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[#64748B]">
                  Outstanding Balance: <strong className="text-amber-600 text-sm">{formatCurrency(record.balanceAmount)}</strong>
                </div>
                {canEdit && Number(record.balanceAmount || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPayForm((v) => !v)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#6255F5] text-white font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Record Balance Payment
                  </button>
                )}
              </div>

              {showPayForm && (
                <form onSubmit={handleRecordPayment} className="p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div><label className={labelCls}>Amount Paid (₹) *</label><input type="number" min="1" max={record.balanceAmount} required className={inputCls} value={payForm.amountPaid} onChange={(e) => setPayForm({ ...payForm, amountPaid: e.target.value })} /></div>
                  <div><label className={labelCls}>Method</label><CustomSelect searchable={false} value={payForm.paymentMethod} onChange={(val) => setPayForm({ ...payForm, paymentMethod: val })} options={PAYMENT_METHODS} /></div>
                  <div><label className={labelCls}>Date</label><input type="date" className={inputCls} value={payForm.paymentDate} onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })} /></div>
                  <div><label className={labelCls}>Transaction Ref</label><input className={inputCls} value={payForm.transactionReference} onChange={(e) => setPayForm({ ...payForm, transactionReference: e.target.value })} /></div>
                  <div className="sm:col-span-3"><label className={labelCls}>Notes</label><input className={inputCls} value={payForm.paymentNotes} onChange={(e) => setPayForm({ ...payForm, paymentNotes: e.target.value })} /></div>
                  <div className="flex items-end justify-end gap-2">
                    <button type="button" onClick={() => setShowPayForm(false)} className="px-3 py-2 rounded-xl border font-semibold">Cancel</button>
                    <button type="submit" disabled={savingPay} className="px-4 py-2 rounded-xl bg-[#6255F5] text-white font-semibold">{savingPay ? 'Saving...' : 'Save'}</button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-[#E5EAF2] dark:border-[#30313D] rounded-xl">
                <table className="w-full text-start border-collapse">
                  <thead className="bg-[#F4F7FC] dark:bg-[#242530] text-[10px] uppercase text-[#64748B]">
                    <tr>
                      <th className="py-2.5 px-3">Payment ID</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Method &amp; Ref</th>
                      <th className="py-2.5 px-3">Paid</th>
                      <th className="py-2.5 px-3">Balance</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Recorded By</th>
                      <th className="py-2.5 px-3 text-end">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                    {(record.payments || []).map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#6255F5]">{p.paymentId}</td>
                        <td className="py-2.5 px-3">{formatDate(p.paymentDate)}</td>
                        <td className="py-2.5 px-3">{p.paymentMethod} {p.transactionReference ? `· ${p.transactionReference}` : ''}</td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-600">{formatCurrency(p.amountPaid)}</td>
                        <td className="py-2.5 px-3 text-amber-600">{formatCurrency(p.balanceAmount)}</td>
                        <td className="py-2.5 px-3"><StatusBadge status={p.paymentStatus} /></td>
                        <td className="py-2.5 px-3">{p.recordedByName || 'Admin'}</td>
                        <td className="py-2.5 px-3 text-end">
                          <button type="button" onClick={() => handlePrintReceipt(p)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530]" title="Print Receipt">
                            <Printer className="w-4 h-4 text-[#6255F5]" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(record.payments || []).length === 0 && (
                      <tr><td colSpan={8} className="py-6 text-center text-[#64748B]">No payment records yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'renewals' && (
            <div className="space-y-2.5">
              {(record.renewalHistory || []).slice().reverse().map((h, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#172B45] dark:text-[#F5F6FA] inline-flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-[#6255F5]" />
                      {formatDate(h.newStartDate)} to {formatDate(h.newEndDate)}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      Renewed on {formatDate(h.renewedAt, true)} by {h.renewedByName || 'Admin'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B] flex flex-wrap gap-3">
                    <span>Previous: {formatDate(h.previousStartDate)} - {formatDate(h.previousEndDate)}</span>
                    <span>Amount: <strong>{formatCurrency(h.totalPayable || h.renewalAmount)}</strong></span>
                    {h.paymentStatus && <span>Payment: <strong>{h.paymentStatus}</strong> ({h.paymentMethod || 'N/A'})</span>}
                  </div>
                  {h.notes && <div className="text-[11px] text-[#64748B]">Notes: {h.notes}</div>}
                </div>
              ))}
              {(record.renewalHistory || []).length === 0 && (
                <div className="py-8 text-center text-[#64748B]">No renewal history recorded yet.</div>
              )}
            </div>
          )}
        </div>
      )}
    </AdminModal>
  );
}
