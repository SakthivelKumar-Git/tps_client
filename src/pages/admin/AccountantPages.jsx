import React, { useState, useEffect, useCallback } from 'react';
import {
  IndianRupee,
  Wallet,
  Receipt,
  FileText,
  Plus,
  CheckCircle2,
  XCircle,
  Download,
  FileCheck2,
  Printer,
  RefreshCw,
  Fuel,
  Save
} from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { ConfirmationModal, useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatCurrency, formatDate, formatInputDate, exportToCsv, inputCls, labelCls, cardCls } from '../../utils/crmUtils';
import { useAuth } from '../../context/AuthContext';

// ==================== /admin/accountant ====================
export function AccountantDashboardPage() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getFinancialSummary();
      setSummary(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load financial summary');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = summary?.kpis || {};

  const handleExportFinancials = () => {
    const rows = summary?.serviceBillingRecords || [];
    if (!rows.length) {
      toast.warning('No financial billing records available to export.');
      return;
    }
    exportToCsv(
      'tps-financial-statement',
      [
        { key: 'serviceId', label: 'Service ID' },
        { key: 'customerName', label: 'Customer' },
        { key: 'brand', label: 'Brand' },
        { key: 'serviceDate', label: 'Date', render: (r) => formatDate(r.serviceDate) },
        { key: 'labourCharges', label: 'Labour' },
        { key: 'partsCharges', label: 'Parts' },
        { key: 'totalCharges', label: 'Total Charges' },
        { key: 'paymentStatus', label: 'Payment Status' }
      ],
      rows
    );
    toast.success('Financial statement CSV exported');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">Accountant Financial Dashboard</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Monitor service billing, payment collections, payroll disbursements, and expense settlements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={handleExportFinancials}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Financial Statement
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Service Revenue (Total)', val: formatCurrency(kpis.totalServiceRevenue || 0), icon: IndianRupee, accent: 'text-[#6255F5] bg-[#6255F5]/10' },
          { label: 'Collected Payments', val: formatCurrency(kpis.collectedRevenue || 0), icon: CheckCircle2, accent: 'text-emerald-600 bg-emerald-500/10' },
          { label: 'Pending Service Payments', val: formatCurrency(kpis.pendingPayments || 0), icon: Receipt, accent: 'text-[#FF8A24] bg-[#FF8A24]/10' },
          { label: 'Payroll Paid / Pending Exp.', val: `${formatCurrency(kpis.totalPayrollPaid || 0)} (${kpis.pendingExpenseClaims || 0} claims)`, icon: Wallet, accent: 'text-blue-600 bg-blue-500/10' }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`${cardCls} p-5 flex items-start justify-between gap-3`}>
              <div>
                <div className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{card.label}</div>
                <div className="font-heading font-bold text-xl mt-1">{loading ? '...' : card.val}</div>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <DataTable
        title="Service Billing & Payment History"
        loading={loading}
        data={summary?.serviceBillingRecords || []}
        exportFilename="tps-service-billing"
        columns={[
          { key: 'serviceId', label: 'Service ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.serviceId}</span> },
          { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold">{r.customerName}</span> },
          { key: 'brand', label: 'Brand' },
          { key: 'serviceDate', label: 'Service Date', render: (r) => formatDate(r.serviceDate) },
          { key: 'labourCharges', label: 'Labour', render: (r) => formatCurrency(r.labourCharges) },
          { key: 'partsCharges', label: 'Parts', render: (r) => formatCurrency(r.partsCharges) },
          { key: 'totalCharges', label: 'Total', render: (r) => <span className="font-bold">{formatCurrency(r.totalCharges)}</span> },
          { key: 'paymentStatus', label: 'Payment Status', render: (r) => <StatusBadge status={r.paymentStatus} /> }
        ]}
      />
    </div>
  );
}

// ==================== /admin/payroll ====================
export function PayrollManagementPage() {
  const toast = useToast();
  const [payrolls, setPayrolls] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewSlip, setPreviewSlip] = useState(null);

  const [form, setForm] = useState({
    employee: '',
    payPeriod: new Date().toISOString().slice(0, 7),
    basicSalary: 0,
    allowances: 0,
    incentives: 0,
    deductions: 0,
    paymentStatus: 'Pending',
    paymentReference: ''
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pList, sList, eRes] = await Promise.all([
        api.getPayrollList(),
        api.getPayslips(),
        api.getEmployees({ limit: 100 })
      ]);
      setPayrolls(pList || []);
      setPayslips(sList || []);
      setEmployees(eRes?.data || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load payroll records');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, []);

  const handleSavePayroll = async (e) => {
    e.preventDefault();
    if (saving || !form.employee) return;
    setSaving(true);
    try {
      await api.savePayrollRecord(form);
      toast.success('Payroll record saved cleanly');
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save payroll record');
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePayslip = async (payrollRow) => {
    try {
      const res = await api.generatePayslip(payrollRow.id);
      toast.success(`Payslip ${res.data?.payslipId || ''} ready`);
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate payslip');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">Payroll &amp; Payslip Management</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Manage salary breakdowns, process monthly payroll runs, and issue official employee payslips.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const firstEmp = employees[0];
            setForm({
              employee: firstEmp?.id || '',
              payPeriod: new Date().toISOString().slice(0, 7),
              basicSalary: firstEmp?.salary || 0,
              allowances: 0,
              incentives: 0,
              deductions: 0,
              paymentStatus: 'Paid',
              paymentReference: ''
            });
            setModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Process Salary / Payroll
        </button>
      </div>

      <DataTable
        title="Monthly Payroll Records"
        loading={loading}
        data={payrolls}
        exportFilename="tps-payroll"
        columns={[
          { key: 'payPeriod', label: 'Period', render: (r) => <span className="font-bold">{r.payPeriod}</span> },
          { key: 'employeeId', label: 'Emp ID', render: (r) => <span className="font-semibold text-[#6255F5]">{r.employeeId}</span> },
          { key: 'employeeName', label: 'Employee' },
          { key: 'basicSalary', label: 'Basic', render: (r) => formatCurrency(r.basicSalary) },
          { key: 'allowances', label: 'Allowances', render: (r) => formatCurrency(r.allowances) },
          { key: 'incentives', label: 'Incentives', render: (r) => formatCurrency(r.incentives) },
          { key: 'deductions', label: 'Deductions', render: (r) => formatCurrency(r.deductions) },
          { key: 'netSalary', label: 'Net Salary', render: (r) => <span className="font-bold text-emerald-600">{formatCurrency(r.netSalary)}</span> },
          { key: 'paymentStatus', label: 'Status', render: (r) => <StatusBadge status={r.paymentStatus} /> }
        ]}
        onEdit={(r) => {
          setForm({
            employee: r.employee,
            payPeriod: r.payPeriod,
            basicSalary: r.basicSalary,
            allowances: r.allowances,
            incentives: r.incentives,
            deductions: r.deductions,
            paymentStatus: r.paymentStatus,
            paymentReference: r.paymentReference || ''
          });
          setModalOpen(true);
        }}
        extraRowActions={[
          {
            label: 'Generate Payslip',
            icon: FileCheck2,
            onClick: handleGeneratePayslip
          }
        ]}
      />

      {payslips.length > 0 && (
        <DataTable
          title="Issued Payslips"
          data={payslips}
          exportFilename="tps-payslips"
          columns={[
            { key: 'payslipId', label: 'Payslip ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.payslipId}</span> },
            { key: 'payPeriod', label: 'Pay Period' },
            { key: 'employeeName', label: 'Employee' },
            { key: 'netSalary', label: 'Net Pay', render: (r) => formatCurrency(r.snapshot?.netSalary || 0) },
            { key: 'generatedByName', label: 'Issued By' }
          ]}
          onView={(r) => setPreviewSlip(r)}
        />
      )}

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Save Monthly Payroll Record">
        <form onSubmit={handleSavePayroll} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Employee *</label>
              <CustomSelect
                required
                value={form.employee}
                onChange={(val) => {
                  const eObj = employees.find((emp) => emp.id === val);
                  setForm((prev) => ({
                    ...prev,
                    employee: val,
                    basicSalary: eObj?.salaryReference?.basicSalary ?? eObj?.salary ?? prev.basicSalary
                  }));
                }}
                options={employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` }))}
              />
            </div>
            <div>
              <label className={labelCls}>Pay Period (YYYY-MM) *</label>
              <input type="month" required className={inputCls} value={form.payPeriod} onChange={(e) => setForm({ ...form, payPeriod: e.target.value })} />
            </div>
            <div><label className={labelCls}>Basic Salary (₹)</label><input type="number" min="0" className={inputCls} value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} /></div>
            <div><label className={labelCls}>Allowances (₹)</label><input type="number" min="0" className={inputCls} value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} /></div>
            <div><label className={labelCls}>Incentives (₹)</label><input type="number" min="0" className={inputCls} value={form.incentives} onChange={(e) => setForm({ ...form, incentives: e.target.value })} /></div>
            <div><label className={labelCls}>Deductions (₹)</label><input type="number" min="0" className={inputCls} value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Payment Status</label>
              <CustomSelect searchable={false} value={form.paymentStatus} onChange={(val) => setForm({ ...form, paymentStatus: val })} options={['Pending', 'Processed', 'Paid']} />
            </div>
            <div><label className={labelCls}>Payment / NEFT Reference</label><input className={inputCls} value={form.paymentReference} onChange={(e) => setForm({ ...form, paymentReference: e.target.value })} /></div>
          </div>
          <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] text-xs font-semibold flex justify-between">
            <span>Calculated Net Salary:</span>
            <span className="text-emerald-600 font-bold text-sm">
              {formatCurrency(Math.max(0, Number(form.basicSalary || 0) + Number(form.allowances || 0) + Number(form.incentives || 0) - Number(form.deductions || 0)))}
            </span>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
              {saving ? 'Saving...' : 'Save Payroll'}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal isOpen={Boolean(previewSlip)} onClose={() => setPreviewSlip(null)} title={`Payslip ${previewSlip?.payslipId || ''}`} maxWidth="max-w-lg">
        {previewSlip && (
          <div className="space-y-4 text-xs">
            <div className="border-b border-[#E5EAF2] dark:border-[#30313D] pb-3 flex justify-between">
              <div>
                <div className="font-heading font-bold text-base">TRUE POWER SOLUTIONS</div>
                <div className="text-[#64748B]">Salary Slip — {previewSlip.payPeriod}</div>
              </div>
              <button type="button" onClick={() => window.print()} className="no-print px-3 py-1.5 rounded-lg bg-[#6255F5] text-white font-semibold inline-flex items-center gap-1">
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>Employee: <strong>{previewSlip.employeeName}</strong></div>
              <div>Emp ID: <strong>{previewSlip.employeeId}</strong></div>
              <div>Designation: <strong>{previewSlip.designation}</strong></div>
              <div>Department: <strong>{previewSlip.department}</strong></div>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] space-y-1.5">
              <div className="flex justify-between"><span>Basic Salary</span><strong>{formatCurrency(previewSlip.snapshot?.basicSalary)}</strong></div>
              <div className="flex justify-between"><span>Allowances</span><strong>{formatCurrency(previewSlip.snapshot?.allowances)}</strong></div>
              <div className="flex justify-between"><span>Incentives</span><strong>{formatCurrency(previewSlip.snapshot?.incentives)}</strong></div>
              <div className="flex justify-between text-red-500"><span>Deductions</span><strong>- {formatCurrency(previewSlip.snapshot?.deductions)}</strong></div>
              <div className="border-t border-[#E5EAF2] dark:border-[#30313D] pt-1.5 flex justify-between text-sm font-bold text-emerald-600">
                <span>Net Pay</span><span>{formatCurrency(previewSlip.snapshot?.netSalary)}</span>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}

// ==================== /admin/expenses (PHASE 13 EXPENSE TRACKER) ====================
export function ExpensesApprovalPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isSuperAdmin = user?.role === 'Super Admin';
  const canEditPetrolRate = ['Super Admin', 'Admin', 'Accountant'].includes(user?.role);
  const [dashboard, setDashboard] = useState(null);
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportTab, setReportTab] = useState('claims');

  // Petrol Rate Setting
  const [petrolRate, setPetrolRate] = useState(5);
  const [petrolRateInput, setPetrolRateInput] = useState('5');
  const [petrolMeta, setPetrolMeta] = useState({ updatedAt: null, updatedByName: '' });
  const [savingRate, setSavingRate] = useState(false);

  // Create / Edit Expense modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);
  const [form, setForm] = useState({
    title: '',
    expenseType: 'Other',
    kilometresTravelled: '',
    actualServiceCost: '',
    category: 'Travel',
    description: '',
    amount: '',
    gstAmount: '0',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    vendorPayee: '',
    referenceNumber: '',
    notes: ''
  });

  // Decision / Settlement / Rejection modal
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [deciding, setDeciding] = useState(false);

  // History & Categories modals
  const [historyData, setHistoryData] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // Modification Requests
  const [modRequests, setModRequests] = useState([]);
  const [modStatusFilter, setModStatusFilter] = useState('Pending Review');
  const [modDeptFilter, setModDeptFilter] = useState('All');
  const [modInspect, setModInspect] = useState(null);
  const [modRemarks, setModRemarks] = useState('');
  const [modAcctVerified, setModAcctVerified] = useState(false);
  const [modReviewBusy, setModReviewBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, list, modList, cats, expSettings] = await Promise.all([
        api.getExpenseDashboard({ category: catFilter, startDate, endDate }),
        api.getExpenses({ status: statusFilter, category: catFilter, paymentMethod: paymentFilter, startDate, endDate, search }),
        api.getExpenseModifications({ status: modStatusFilter, department: modDeptFilter, startDate, endDate, search }).catch(() => []),
        api.getExpenseCategories(),
        api.getExpenseSettings().catch(() => null)
      ]);
      setDashboard(dash || null);
      setExpenses(list || []);
      setModRequests(modList || []);
      setCategories(cats || []);
      if (expSettings && typeof expSettings.petrolRatePerKm === 'number') {
        setPetrolRate(expSettings.petrolRatePerKm);
        setPetrolRateInput(String(expSettings.petrolRatePerKm));
        setPetrolMeta({ updatedAt: expSettings.petrolRateUpdatedAt, updatedByName: expSettings.petrolRateUpdatedByName });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load expenses');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, catFilter, paymentFilter, startDate, endDate, search, modStatusFilter, modDeptFilter, toast]);

  const handleReviewMod = async (decision) => {
    if (!modInspect || modReviewBusy) return;
    if (['reject', 'request_info'].includes(decision) && !modRemarks.trim()) {
      toast.error('Please enter remarks before rejecting or requesting more info.');
      return;
    }
    setModReviewBusy(true);
    try {
      const res = await api.reviewExpenseModification(modInspect.id || modInspect._id, {
        decision,
        adminRemarks: modRemarks.trim(),
        confirmAccountingVerification: modAcctVerified
      });
      toast.success(res?.message || 'Modification request updated.');
      setModInspect(null);
      setModRemarks('');
      setModAcctVerified(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to process modification request');
    } finally {
      setModReviewBusy(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter, catFilter, paymentFilter, startDate, endDate, search]);

  const handleSavePetrolRate = async (e) => {
    e.preventDefault();
    const val = Number(petrolRateInput);
    if (isNaN(val) || val < 0) return toast.error('Enter a valid non-negative petrol rate.');
    setSavingRate(true);
    try {
      await api.updateExpenseSettings({ petrolRatePerKm: val });
      setPetrolRate(val);
      toast.success(`Petrol reimbursement rate updated to ₹${val}/km`);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update petrol rate');
    } finally {
      setSavingRate(false);
    }
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('totalAmount', String(Number(form.amount || 0) + Number(form.gstAmount || 0)));
      if (receiptFile) fd.append('receipt', receiptFile);
      if (editing) {
        await api.updateExpense(editing.id, fd);
        toast.success(`Updated expense ${editing.expenseId}`);
      } else {
        await api.submitExpense(fd);
        toast.success('Expense claim submitted!');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save expense');
    } finally {
      setSaving(false);
    }
  };

  const confirmDecision = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!decisionTarget || deciding) return;
    setDeciding(true);
    try {
      await api.decideExpense(decisionTarget.row.id, {
        decision: decisionTarget.decision,
        rejectionReason: decisionReason,
        paymentReference: paymentRef,
        paymentMethod
      });
      toast.success(`Expense ${decisionTarget.row.expenseId} marked ${decisionTarget.decision}`);
      setDecisionTarget(null);
      setDecisionReason('');
      setPaymentRef('');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update expense claim');
    } finally {
      setDeciding(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.createExpenseCategory({ name: newCatName.trim() });
      toast.success(`Added category "${newCatName.trim()}"`);
      setNewCatName('');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add category');
    }
  };

  const kpis = dashboard?.kpis || {};
  const catNames = categories.filter((c) => c.status !== 'Inactive').map((c) => c.name);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">Expense Management &amp; Tracker</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Submit, verify, approve, and settle operational, travel, spare-part, and reimbursement claims.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setCatModalOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold"
            >
              Manage Categories ({catNames.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setReceiptFile(null);
              setForm({
                title: '',
                expenseType: 'Other',
                kilometresTravelled: '',
                actualServiceCost: '',
                category: catNames[0] || 'Travel',
                description: '',
                amount: '',
                gstAmount: '0',
                expenseDate: new Date().toISOString().split('T')[0],
                paymentMethod: 'Cash',
                vendorPayee: '',
                referenceNumber: '',
                notes: ''
              });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      {/* Expense Dashboard KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {[
          { label: 'Total Expenses', value: formatCurrency(kpis.totalExpenses || 0), color: 'text-[#6255F5]' },
          { label: "This Month's", value: formatCurrency(kpis.thisMonthExpenses || 0), color: 'text-blue-600' },
          { label: 'Pending Approvals', value: `${kpis.pendingApprovalsCount || 0} (${formatCurrency(kpis.pendingApprovalsAmount || 0)})`, color: 'text-[#FF8A24]' },
          { label: 'Approved Expenses', value: formatCurrency(kpis.approvedAmount || 0), color: 'text-emerald-600' },
          { label: 'Rejected Expenses', value: formatCurrency(kpis.rejectedAmount || 0), color: 'text-rose-500' },
          { label: 'Paid Expenses', value: formatCurrency(kpis.paidAmount || 0), color: 'text-emerald-700' },
          { label: 'Outstanding Reimb.', value: formatCurrency(kpis.outstandingReimbursements || 0), color: 'text-amber-600' }
        ].map((card) => (
          <div key={card.label} className={`${cardCls} p-3.5`}>
            <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{card.label}</div>
            <div className={`font-heading font-bold text-base mt-1 ${card.color}`}>{loading ? '...' : card.value}</div>
          </div>
        ))}
      </div>

      {/* Petrol Rate Settings & Date Range Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <form onSubmit={handleSavePetrolRate} className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <Fuel className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold">Petrol Reimbursement Rate</div>
              <div className="text-[11px] text-[#64748B]">
                Active: <strong>₹{petrolRate}/km</strong>
                {petrolMeta.updatedByName ? ` · Updated by ${petrolMeta.updatedByName}` : ''}
              </div>
            </div>
          </div>
          {canEditPetrolRate && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0"
                value={petrolRateInput}
                onChange={(e) => setPetrolRateInput(e.target.value)}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs font-semibold"
              />
              <button
                type="submit"
                disabled={savingRate}
                className="px-3 py-1.5 rounded-lg bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> {savingRate ? 'Saving...' : 'Update Rate'}
              </button>
            </div>
          )}
        </form>

        <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3 text-xs`}>
          <span className="font-bold text-[#64748B]">Date Range:</span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530]" />
          <span className="text-[#64748B]">to</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530]" />
          {(startDate || endDate) && (
            <button type="button" onClick={() => { setStartDate(''); setEndDate(''); }} className="text-xs font-semibold text-[#6255F5] hover:underline">
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Report View Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'claims', label: 'All Expense Claims' },
          { id: 'monthly', label: 'Monthly Report' },
          { id: 'category', label: 'Category-wise Report' },
          { id: 'employee', label: 'Employee-wise Report' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setReportTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              reportTab === t.id
                ? 'bg-[#6255F5] text-white'
                : 'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {reportTab === 'claims' ? (
        <DataTable
          title="Expense Claims"
          loading={loading}
          data={expenses}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search EXP ID, title, vendor, employee..."
          filters={[
            { key: 'status', label: 'Status', options: ['Draft', 'Submitted', 'Pending Approval', 'Approved', 'Rejected', 'Paid'] },
            { key: 'category', label: 'Category', options: catNames },
            { key: 'paymentMethod', label: 'Payment', options: ['Cash', 'Bank Transfer', 'UPI', 'Cheque', 'Corporate Card', 'Personal Card', 'Other'] }
          ]}
          filterValues={{ status: statusFilter, category: catFilter, paymentMethod: paymentFilter }}
          onFilterChange={(k, v) => {
            if (k === 'status') setStatusFilter(v);
            else if (k === 'category') setCatFilter(v);
            else if (k === 'paymentMethod') setPaymentFilter(v);
          }}
          onClearFilters={() => { setStatusFilter('All'); setCatFilter('All'); setPaymentFilter('All'); setStartDate(''); setEndDate(''); }}
          exportFilename="tps-expenses"
          onDelete={canEditPetrolRate ? async (r) => {
            try {
              await api.deleteExpense(r.id);
              toast.success(`Deleted expense ${r.expenseId}`);
              load();
            } catch (err) {
              toast.error(err?.response?.data?.message || 'Unable to delete expense');
            }
          } : undefined}
          onEdit={(r) => {
            setEditing(r);
            setReceiptFile(null);
            setForm({
              title: r.title || '',
              expenseType: r.expenseType || 'Other',
              kilometresTravelled: r.kilometresTravelled ?? '',
              actualServiceCost: r.actualServiceCost ?? '',
              category: r.category || 'Travel',
              description: r.description || '',
              amount: r.amount ?? '',
              gstAmount: r.gstAmount ?? 0,
              expenseDate: formatInputDate(r.expenseDate),
              paymentMethod: r.paymentMethod || 'Cash',
              vendorPayee: r.vendorPayee || '',
              referenceNumber: r.referenceNumber || '',
              notes: r.notes || ''
            });
            setModalOpen(true);
          }}
          columns={[
            { key: 'expenseId', label: 'Expense ID', render: (r) => <span className="font-bold text-[#6255F5]">{r.expenseId}</span> },
            { key: 'title', label: 'Title', render: (r) => <span className="font-semibold">{r.title || r.description}</span> },
            { key: 'employeeName', label: 'Submitted By' },
            { key: 'category', label: 'Category' },
            { key: 'vendorPayee', label: 'Vendor / Payee', render: (r) => r.vendorPayee || '—' },
            { key: 'expenseDate', label: 'Date', render: (r) => formatDate(r.expenseDate) },
            { key: 'totalAmount', label: 'Total (incl GST)', render: (r) => <span className="font-bold">{formatCurrency(r.totalAmount || r.amount)}</span> },
            {
              key: 'receiptUrl',
              label: 'Receipt',
              render: (r) =>
                r.receiptUrl ? (
                  <a href={r.receiptUrl} target="_blank" rel="noreferrer" className="text-[#6255F5] underline text-xs font-semibold">
                    View
                  </a>
                ) : (
                  '—'
                )
            },
            { key: 'approvalStatus', label: 'Status', render: (r) => <StatusBadge status={r.approvalStatus} /> }
          ]}
          extraRowActions={[
            { label: 'Approve', icon: CheckCircle2, onClick: (row) => setDecisionTarget({ row, decision: 'Approved' }) },
            { label: 'Mark Paid', icon: IndianRupee, onClick: (row) => setDecisionTarget({ row, decision: 'Paid' }) },
            { label: 'Reject', icon: XCircle, onClick: (row) => setDecisionTarget({ row, decision: 'Rejected' }) },
            {
              label: 'Audit History',
              icon: FileText,
              onClick: async (row) => {
                const h = await api.getExpenseHistory(row.id);
                setHistoryData(h);
              }
            }
          ]}
        />
      ) : (
        <div className={`${cardCls} p-5`}>
          <h2 className="font-heading font-bold text-base mb-3 capitalize">{reportTab}-wise Expense Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(reportTab === 'monthly' ? dashboard?.monthlyReport || [] : reportTab === 'category' ? dashboard?.categoryReport || [] : dashboard?.employeeReport || []).map((row, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm">{row.month || row.category || row.employeeName}</div>
                  <div className="text-[#64748B]">{row.count} claim(s){row.paid !== undefined ? ` · Paid ${formatCurrency(row.paid)}` : ''}</div>
                </div>
                <div className="font-heading font-bold text-base text-[#6255F5]">{formatCurrency(row.total)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense Modification Requests Section */}
      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-base">Expense Modification Requests</h2>
            <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
              Review employee amendment requests before any original expense record is updated.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={modStatusFilter}
              onChange={(e) => setModStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] font-semibold"
            >
              {['Pending Review', 'Additional Information Required', 'Approved', 'Rejected', 'Cancelled', 'All'].map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <input
              placeholder="Department filter..."
              value={modDeptFilter === 'All' ? '' : modDeptFilter}
              onChange={(e) => setModDeptFilter(e.target.value || 'All')}
              className="px-3 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530]"
            />
          </div>
        </div>

        {modRequests.length === 0 ? (
          <p className="text-xs text-[#64748B] py-4 text-center">No modification requests matching the selected filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase text-[#64748B] border-b border-[#E5EAF2] dark:border-[#30313D]">
                <tr>
                  <th className="py-2 pr-3">Request ID</th>
                  <th className="py-2 pr-3">Expense ID</th>
                  <th className="py-2 pr-3">Employee</th>
                  <th className="py-2 pr-3">Dept</th>
                  <th className="py-2 pr-3">Original Amt</th>
                  <th className="py-2 pr-3">Requested Amt</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2 pr-3">Submitted</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {modRequests.map((m) => {
                  const origAmt = m.originalSnapshot?.amount ?? 0;
                  const reqAmt = m.requestedChanges?.amount !== undefined ? m.requestedChanges.amount : origAmt;
                  return (
                    <tr key={m.id || m._id}>
                      <td className="py-2.5 pr-3 font-bold text-[#9E1B42] dark:text-[#E15B64] whitespace-nowrap">{m.requestId}</td>
                      <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">{m.expenseId}</td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{m.employeeName}</td>
                      <td className="py-2.5 pr-3">{m.department || '—'}</td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{formatCurrency(origAmt)}</td>
                      <td className="py-2.5 pr-3 font-bold whitespace-nowrap">{formatCurrency(reqAmt)}</td>
                      <td className="py-2.5 pr-3 max-w-[200px] truncate">{m.modificationReason}</td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{formatDate(m.createdAt)}</td>
                      <td className="py-2.5 pr-3"><StatusBadge status={m.status} /></td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setModInspect(m);
                            setModRemarks(m.adminRemarks || '');
                            setModAcctVerified(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-[11px] font-semibold"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modification Comparison & Verification Modal */}
      <AdminModal
        isOpen={Boolean(modInspect)}
        onClose={() => setModInspect(null)}
        title={`Verify Modification — ${modInspect?.requestId || ''} (${modInspect?.expenseId || ''})`}
        maxWidth="max-w-3xl"
      >
        {modInspect && (() => {
          const orig = modInspect.originalSnapshot || {};
          const chg = modInspect.requestedChanges || {};
          const origAmt = Number(orig.amount || 0);
          const nextAmt = chg.amount !== undefined ? Number(chg.amount) : origAmt;
          const diff = nextAmt - origAmt;
          const isPaid = orig.paymentStatus === 'Paid' || orig.approvalStatus === 'Paid';
          const canReview = ['Pending Review', 'Additional Information Required'].includes(modInspect.status);
          const rows = [
            { label: 'Category', o: orig.category, n: chg.category },
            { label: 'Expense Date', o: formatDate(orig.expenseDate), n: chg.expenseDate ? formatDate(chg.expenseDate) : undefined },
            { label: 'Amount', o: formatCurrency(origAmt), n: chg.amount !== undefined ? formatCurrency(nextAmt) : undefined },
            { label: 'Payment Method', o: orig.paymentMethod, n: chg.paymentMethod },
            { label: 'Description', o: orig.description, n: chg.description },
            { label: 'Notes', o: orig.notes || '—', n: chg.notes },
          ];
          return (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]">
                <div>
                  <strong>{modInspect.employeeName}</strong> ({modInspect.employeeId}) · {modInspect.department || 'General'}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${diff > 0 ? 'text-rose-500' : diff < 0 ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                    Amount Difference: {diff > 0 ? `+${formatCurrency(diff)}` : formatCurrency(diff)}
                  </span>
                  <StatusBadge status={modInspect.status} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-1">
                <div><strong>Modification Reason:</strong> {modInspect.modificationReason}</div>
                {modInspect.employeeNotes && <div><strong>Employee Follow-up Notes:</strong> {modInspect.employeeNotes}</div>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] space-y-2">
                  <div className="font-bold uppercase text-[11px] text-[#64748B]">Original Expense</div>
                  {rows.map((r) => (
                    <div key={r.label}>
                      <span className="text-[#64748B] block">{r.label}</span>
                      <span className="font-semibold">{r.o}</span>
                    </div>
                  ))}
                  <div>
                    <span className="text-[#64748B] block">Original Receipt</span>
                    {orig.receiptUrl ? <a href={orig.receiptUrl} target="_blank" rel="noreferrer" className="text-[#9E1B42] underline font-semibold">View Original Receipt</a> : 'None'}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#9E1B42]/30 bg-[#9E1B42]/[0.03] space-y-2">
                  <div className="font-bold uppercase text-[11px] text-[#9E1B42] dark:text-[#E15B64]">Requested Changes</div>
                  {rows.map((r) => {
                    const changed = r.n !== undefined;
                    return (
                      <div key={r.label} className={changed ? 'p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30' : 'opacity-70'}>
                        <span className="text-[#64748B] block">{r.label} {changed ? '(Changed)' : '(Unchanged)'}</span>
                        <span className="font-semibold">{changed ? r.n : r.o}</span>
                      </div>
                    );
                  })}
                  <div className={chg.receiptUrl ? 'p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30' : 'opacity-70'}>
                    <span className="text-[#64748B] block">Replacement Receipt</span>
                    {chg.receiptUrl ? <a href={chg.receiptUrl} target="_blank" rel="noreferrer" className="text-[#9E1B42] underline font-semibold">View Replacement Receipt</a> : 'No replacement uploaded'}
                  </div>
                </div>
              </div>

              {canReview && (
                <div className="space-y-3 pt-2 border-t border-[#E5EAF2] dark:border-[#30313D]">
                  {isPaid && (
                    <label className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={modAcctVerified}
                        onChange={(e) => setModAcctVerified(e.target.checked)}
                        className="mt-0.5 accent-[#9E1B42]"
                      />
                      <span>
                        <strong>Paid/Reconciled Expense Verification:</strong> Confirm accounting verification before updating this already-paid expense.
                      </span>
                    </label>
                  )}
                  <div>
                    <label className={labelCls}>Admin / Accountant Remarks (required for Reject / Request Info)</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={modRemarks}
                      onChange={(e) => setModRemarks(e.target.value)}
                      placeholder="Enter verification notes, rejection reason, or requested clarification..."
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      disabled={modReviewBusy}
                      onClick={() => handleReviewMod('request_info')}
                      className="px-3.5 py-2 rounded-xl border border-amber-400 text-amber-700 dark:text-amber-300 font-semibold"
                    >
                      Request More Info
                    </button>
                    <button
                      type="button"
                      disabled={modReviewBusy}
                      onClick={() => handleReviewMod('reject')}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                    >
                      Reject Request
                    </button>
                    <button
                      type="button"
                      disabled={modReviewBusy}
                      onClick={() => handleReviewMod('approve')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      {modReviewBusy ? 'Processing...' : 'Approve & Apply Changes'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </AdminModal>

      {/* Create/Edit Expense Modal */}
      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Expense ${editing.expenseId}` : 'Add Expense Claim'}>
        <form onSubmit={handleSaveExpense} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Expense Type</label>
              <CustomSelect
                searchable={false}
                value={form.expenseType}
                onChange={(val) => {
                  if (val === 'Petrol') {
                    const km = Number(form.kilometresTravelled || 0);
                    setForm({ ...form, expenseType: val, category: 'Fuel', amount: km > 0 ? String((km * petrolRate).toFixed(2)) : form.amount });
                  } else {
                    setForm({ ...form, expenseType: val });
                  }
                }}
                options={['Other', 'Petrol', 'Service Cost']}
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <CustomSelect searchable={false} value={form.category} onChange={(val) => setForm({ ...form, category: val })} options={catNames} />
            </div>
            {form.expenseType === 'Petrol' && (
              <div>
                <label className={labelCls}>Kilometres Travelled (Rate: ₹{petrolRate}/km) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  className={inputCls}
                  value={form.kilometresTravelled}
                  onChange={(e) => {
                    const km = Number(e.target.value || 0);
                    setForm({
                      ...form,
                      kilometresTravelled: e.target.value,
                      amount: km > 0 ? String((km * petrolRate).toFixed(2)) : '0'
                    });
                  }}
                  placeholder="e.g. 42"
                />
              </div>
            )}
            {form.expenseType === 'Service Cost' && (
              <div>
                <label className={labelCls}>Actual Service Cost (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={inputCls}
                  value={form.actualServiceCost}
                  onChange={(e) => setForm({ ...form, actualServiceCost: e.target.value, amount: e.target.value })}
                />
              </div>
            )}
            <div><label className={labelCls}>Expense Title *</label><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Salem Site Visit Fuel" /></div>
            <div>
              <label className={labelCls}>Base Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                readOnly={form.expenseType === 'Petrol' && Number(form.kilometresTravelled || 0) > 0}
                className={inputCls}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div><label className={labelCls}>GST / Tax (₹)</label><input type="number" step="0.01" min="0" className={inputCls} value={form.gstAmount} onChange={(e) => setForm({ ...form, gstAmount: e.target.value })} /></div>
            <div><label className={labelCls}>Expense Date *</label><input type="date" required className={inputCls} value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} /></div>
            <div>
              <label className={labelCls}>Payment Method</label>
              <CustomSelect searchable={false} value={form.paymentMethod} onChange={(val) => setForm({ ...form, paymentMethod: val })} options={['Cash', 'Bank Transfer', 'UPI', 'Cheque', 'Corporate Card', 'Personal Card', 'Other']} />
            </div>
            <div><label className={labelCls}>Vendor / Payee</label><input className={inputCls} value={form.vendorPayee} onChange={(e) => setForm({ ...form, vendorPayee: e.target.value })} /></div>
            <div><label className={labelCls}>Reference / Bill No</label><input className={inputCls} value={form.referenceNumber} onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })} /></div>
          </div>
          <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex justify-between text-xs font-bold">
            <span>Total Amount (Base + GST):</span>
            <span className="text-[#6255F5] text-sm">{formatCurrency(Number(form.amount || 0) + Number(form.gstAmount || 0))}</span>
          </div>
          <div><label className={labelCls}>Description *</label><textarea required rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className={labelCls}>Notes</label><input className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div>
            <label className={labelCls}>Receipt / Bill Attachment</label>
            <input type="file" accept="image/*,application/pdf" className={inputCls} onChange={(e) => setReceiptFile(e.target.files?.[0] || null)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">{saving ? 'Saving...' : 'Save Expense'}</button>
          </div>
        </form>
      </AdminModal>

      {/* Decision Modal (Approve / Reject with Reason / Mark Paid with Reference) */}
      <AdminModal isOpen={Boolean(decisionTarget)} onClose={() => setDecisionTarget(null)} title={`${decisionTarget?.decision || ''} Expense ${decisionTarget?.row?.expenseId || ''}`} maxWidth="max-w-md">
        <form onSubmit={confirmDecision} className="space-y-3.5 text-xs">
          <p>
            Update claim <strong>{decisionTarget?.row?.expenseId}</strong> ({formatCurrency(decisionTarget?.row?.totalAmount || decisionTarget?.row?.amount)} — {decisionTarget?.row?.employeeName}) to <strong>{decisionTarget?.decision}</strong>?
          </p>
          {decisionTarget?.decision === 'Rejected' && (
            <div>
              <label className={labelCls}>Rejection Reason *</label>
              <textarea required rows={2} className={inputCls} value={decisionReason} onChange={(e) => setDecisionReason(e.target.value)} placeholder="Explain why the claim was rejected..." />
            </div>
          )}
          {decisionTarget?.decision === 'Paid' && (
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className={labelCls}>Settlement Method</label>
                <CustomSelect searchable={false} value={paymentMethod} onChange={setPaymentMethod} options={['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other']} />
              </div>
              <div>
                <label className={labelCls}>UTR / Transaction Reference</label>
                <input className={inputCls} value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="NEFT / UPI Reference" />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDecisionTarget(null)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" disabled={deciding} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white font-semibold">{deciding ? 'Saving...' : 'Confirm'}</button>
          </div>
        </form>
      </AdminModal>

      {/* Audit History Modal */}
      <AdminModal isOpen={Boolean(historyData)} onClose={() => setHistoryData(null)} title={`Audit History — ${historyData?.expense?.expenseId || ''}`} maxWidth="max-w-lg">
        {historyData && (
          <div className="space-y-3 text-xs">
            {(historyData.auditHistory || []).map((h, i) => (
              <div key={i} className="border-l-2 border-[#6255F5] pl-3 py-1">
                <div className="font-bold">{h.action} ({h.status})</div>
                <div>{h.note} — <strong>{h.byName}</strong> · {formatDate(h.timestamp, true)}</div>
              </div>
            ))}
          </div>
        )}
      </AdminModal>

      {/* Super Admin Category Manager Modal */}
      <AdminModal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title="Manage Expense Categories (Super Admin)" maxWidth="max-w-md">
        <div className="space-y-4 text-xs">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input required className={inputCls} placeholder="New category name..." value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#6255F5] text-white font-semibold shrink-0">Add</button>
          </form>
          <div className="max-h-64 overflow-y-auto space-y-1.5">
            {categories.map((c) => (
              <div key={c.id} className="p-2.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between">
                <span className="font-semibold">{c.name}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await api.updateExpenseCategory(c.id, { status: c.status === 'Active' ? 'Inactive' : 'Active' });
                    load();
                  }}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold"
                >
                  {c.status}
                </button>
              </div>
            ))}
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
