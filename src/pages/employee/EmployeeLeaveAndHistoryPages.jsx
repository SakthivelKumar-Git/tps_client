import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  History,
  Plus,
  Send,
  XCircle,
  AlertCircle,
  Camera,
} from 'lucide-react';
import { api, apiAssetUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { AdminModal } from '../../components/admin/AdminModal';
import { useToast } from '../../components/admin/FeedbackModals';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const LEAVE_TYPES = ['Casual', 'Sick', 'Earned', 'Compensatory', 'Unpaid'];

// ==================== /employee/leaves ====================
export function EmployeeLeaveManagementPage() {
  const toast = useToast();
  const [balanceData, setBalanceData] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    leaveType: 'Casual',
    isHalfDay: false,
    halfDaySession: 'First Half',
    startDate: todayStr,
    endDate: todayStr,
    contactDuringLeave: '',
    supportingDocument: '',
    reason: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [balRes, listRes] = await Promise.all([
        api.getLeaveBalance(),
        api.getLeaves({ mine: 'true' }),
      ]);
      setBalanceData(balRes);
      setLeaves(listRes || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load leave data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        endDate: form.isHalfDay ? form.startDate : form.endDate,
      };
      const res = await api.createLeave(payload);
      toast.success(res?.message || 'Leave application submitted');
      setForm({
        leaveType: 'Casual',
        isHalfDay: false,
        halfDaySession: 'First Half',
        startDate: todayStr,
        endDate: todayStr,
        contactDuringLeave: '',
        supportingDocument: '',
        reason: '',
      });
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit leave');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.cancelLeave(id);
      toast.success('Leave request cancelled');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to cancel leave');
    }
  };

  const summary = balanceData?.summary || {};
  const balances = balanceData?.balances || {};

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Leave Management</h1>
        <p className="text-xs text-[#64748B] dark:text-white/55">
          Check your annual leave balances, apply for leave, and track manager approvals.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total Allocation', val: summary.totalAllocated ?? 0, tone: 'text-[#0E1E2E] dark:text-white' },
          { label: 'Used Leave', val: summary.totalUsed ?? 0, tone: 'text-rose-600 dark:text-rose-400' },
          { label: 'Available Leave', val: summary.totalAvailable ?? 0, tone: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Pending', val: summary.pendingCount ?? 0, tone: 'text-amber-500' },
          { label: 'Approved', val: summary.approvedCount ?? 0, tone: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Rejected', val: summary.rejectedCount ?? 0, tone: 'text-rose-500' },
          { label: 'Upcoming', val: summary.upcomingCount ?? 0, tone: 'text-[#9E1B42] dark:text-[#E15B64]' },
        ].map((kpi) => (
          <div key={kpi.label} className={`${cardCls} p-3.5 space-y-1`}>
            <div className="text-[11px] text-[#64748B] dark:text-white/55 truncate">{kpi.label}</div>
            <div className={`font-heading font-bold text-lg ${kpi.tone}`}>
              {loading ? '...' : kpi.val}
            </div>
          </div>
        ))}
      </div>

      {/* Per-Type Allocation */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {LEAVE_TYPES.map((lt) => {
          const b = balances[lt] || { allocated: 0, used: 0 };
          const avail = lt === 'Unpaid' ? '∞' : Math.max(0, Number(b.allocated || 0) - Number(b.used || 0));
          return (
            <div key={lt} className={`${cardCls} p-4 space-y-1`}>
              <div className="text-xs font-bold text-[#9E1B42] dark:text-[#E15B64]">{lt} Leave</div>
              <div className="text-lg font-heading font-bold">{avail} <span className="text-[11px] font-normal text-[#64748B] dark:text-white/50">avail</span></div>
              <div className="text-[11px] text-[#64748B] dark:text-white/50">
                {lt === 'Unpaid' ? `Used: ${b.used || 0} day(s)` : `Allocated: ${b.allocated || 0} · Used: ${b.used || 0}`}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Apply Leave Form */}
        <form onSubmit={handleSubmit} className={`${cardCls} p-5 space-y-4 lg:col-span-2`}>
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
            <h2 className="font-heading font-bold text-base">Apply for Leave</h2>
          </div>

          <div>
            <label className={labelCls}>Leave Type *</label>
            <CustomSelect
              searchable={false}
              value={form.leaveType}
              onChange={(val) => setForm((f) => ({ ...f, leaveType: val }))}
              options={LEAVE_TYPES}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={form.isHalfDay}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  isHalfDay: e.target.checked,
                  endDate: e.target.checked ? f.startDate : f.endDate,
                }))
              }
              className="rounded accent-[#9E1B42]"
            />
            <span>Half-Day Leave (0.5 day)</span>
          </label>

          {form.isHalfDay && (
            <div>
              <label className={labelCls}>Half-Day Session</label>
              <CustomSelect
                searchable={false}
                value={form.halfDaySession}
                onChange={(val) => setForm((f) => ({ ...f, halfDaySession: val }))}
                options={['First Half', 'Second Half']}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>From Date *</label>
              <input
                type="date"
                required
                className={inputCls}
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    startDate: e.target.value,
                    endDate: f.isHalfDay || f.endDate < e.target.value ? e.target.value : f.endDate,
                  }))
                }
              />
            </div>
            <div>
              <label className={labelCls}>To Date *</label>
              <input
                type="date"
                required
                disabled={form.isHalfDay}
                min={form.startDate}
                className={inputCls}
                value={form.isHalfDay ? form.startDate : form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Contact During Leave</label>
            <input
              className={inputCls}
              placeholder="Phone number or alternate contact"
              value={form.contactDuringLeave}
              onChange={(e) => setForm((f) => ({ ...f, contactDuringLeave: e.target.value }))}
            />
          </div>

          <div>
            <label className={labelCls}>Supporting Document Link (Optional)</label>
            <input
              className={inputCls}
              placeholder="Medical certificate / reference URL"
              value={form.supportingDocument}
              onChange={(e) => setForm((f) => ({ ...f, supportingDocument: e.target.value }))}
            />
          </div>

          <div>
            <label className={labelCls}>Reason *</label>
            <textarea
              required
              rows={3}
              className={inputCls}
              placeholder="Explain the reason for your leave request..."
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] hover:opacity-95 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : 'Submit Leave Application'}</span>
          </button>
        </form>

        {/* Recent Applications */}
        <div className={`${cardCls} p-5 space-y-3 lg:col-span-3`}>
          <h2 className="font-heading font-bold text-base">Recent Leave Applications</h2>
          {loading ? (
            <p className="text-xs text-[#64748B]">Loading applications...</p>
          ) : leaves.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B] dark:text-white/50">
              No leave applications submitted yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {leaves.slice(0, 10).map((lv) => (
                <div
                  key={lv.id || lv._id}
                  className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex flex-wrap items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#9E1B42] dark:text-[#E15B64]">
                        {lv.leaveType} Leave
                      </span>
                      <span className="text-[#64748B] dark:text-white/55">
                        · {lv.days} day(s){lv.isHalfDay ? ` (${lv.halfDaySession || 'Half Day'})` : ''}
                      </span>
                      <StatusBadge status={lv.status} />
                    </div>
                    <div className="font-semibold">
                      {formatDate(lv.startDate)} {lv.endDate !== lv.startDate ? `→ ${formatDate(lv.endDate)}` : ''}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-white/60">{lv.reason}</p>
                    {lv.reviewNotes && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        Reviewer note: {lv.reviewNotes}
                      </p>
                    )}
                  </div>
                  {['Pending', 'Approved'].includes(lv.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancel(lv.id || lv._id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-semibold hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== /employee/leave-history ====================
export function EmployeeLeaveHistoryPage() {
  const toast = useToast();
  const [leaves, setLeaves] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [lvRes, txRes] = await Promise.all([
        api.getLeaves({ mine: 'true' }),
        api.getLeaveTransactions(),
      ]);
      setLeaves(lvRes || []);
      setTransactions(txRes || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load leave history');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (id) => {
    try {
      await api.cancelLeave(id);
      toast.success('Leave cancelled and balance updated');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to cancel leave');
    }
  };

  const filtered = leaves.filter((l) => statusFilter === 'All' || l.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">My Leave History</h1>
          <p className="text-xs text-[#64748B] dark:text-white/55">
            Complete history of your leave requests and leave balance ledger transactions.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-[#EEF2F7] dark:bg-white/[0.06] text-xs">
          {['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white shadow-sm'
                  : 'text-[#526277] dark:text-white/65'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">Leave Applications ({filtered.length})</h2>
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="text-xs text-[#64748B] py-6 text-center">No matching leave records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase text-[#64748B] dark:text-white/50 border-b border-[#E5EAF2] dark:border-white/[0.08]">
                <tr>
                  <th className="py-2.5 pr-3">Type</th>
                  <th className="py-2.5 pr-3">Dates</th>
                  <th className="py-2.5 pr-3">Days</th>
                  <th className="py-2.5 pr-3">Reason</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/[0.06]">
                {filtered.map((lv) => (
                  <tr key={lv.id || lv._id}>
                    <td className="py-3 pr-3 font-semibold text-[#9E1B42] dark:text-[#E15B64]">{lv.leaveType}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {formatDate(lv.startDate)} {lv.endDate !== lv.startDate ? `– ${formatDate(lv.endDate)}` : ''}
                    </td>
                    <td className="py-3 pr-3">{lv.days}</td>
                    <td className="py-3 pr-3 max-w-[260px] truncate">{lv.reason}</td>
                    <td className="py-3 pr-3"><StatusBadge status={lv.status} /></td>
                    <td className="py-3 text-right">
                      {['Pending', 'Approved'].includes(lv.status) && (
                        <button
                          type="button"
                          onClick={() => handleCancel(lv.id || lv._id)}
                          className="text-rose-600 dark:text-rose-400 font-semibold hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Leave Transaction Ledger */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
          <h2 className="font-heading font-bold text-sm">Leave Balance Transaction Ledger</h2>
        </div>
        {transactions.length === 0 ? (
          <p className="text-xs text-[#64748B] py-4 text-center">No leave transactions recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id || tx._id}
                className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#9E1B42] dark:text-[#E15B64]">{tx.action}</span>
                  <span className="mx-1.5">·</span>
                  <span className="font-semibold">{tx.leaveType}</span>
                  <div className="text-[11px] text-[#64748B] dark:text-white/55">{tx.notes}</div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${tx.days >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                    {tx.days > 0 ? `+${tx.days}` : tx.days} day(s)
                  </div>
                  <div className="text-[10px] text-[#64748B] dark:text-white/50">
                    Balance After: {tx.balanceAfter} · {formatDate(tx.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== /employee/attendance-history ====================
export function EmployeeAttendanceHistoryPage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [corrOpen, setCorrOpen] = useState(false);
  const [savingCorr, setSavingCorr] = useState(false);
  const [corrForm, setCorrForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    correctionType: 'Missed Clock-Out',
    requestedCheckIn: '',
    requestedCheckOut: '',
    reason: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [attRes, holRes, corrRes] = await Promise.all([
        api.getAttendanceList({ month, limit: 100 }),
        api.getHolidays({ year: month.slice(0, 4) }),
        api.getAttendanceCorrections({ mine: 'true' }),
      ]);
      setRecords(attRes?.data || []);
      setHolidays(holRes || []);
      setCorrections(corrRes || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load attendance history');
    } finally {
      setLoading(false);
    }
  }, [month, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExportCsv = () => {
    const header = ['Date', 'Status', 'Clock In', 'Clock Out', 'Working Hours', 'Notes'];
    const rows = records.map((r) => [
      r.date,
      r.status,
      r.checkIn ? new Date(r.checkIn).toLocaleTimeString('en-IN') : '',
      r.checkOut ? new Date(r.checkOut).toLocaleTimeString('en-IN') : '',
      r.workingHours ?? 0,
      `"${String(r.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCorrSubmit = async (e) => {
    e.preventDefault();
    setSavingCorr(true);
    try {
      await api.createAttendanceCorrection(corrForm);
      toast.success('Correction request submitted');
      setCorrOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit correction');
    } finally {
      setSavingCorr(false);
    }
  };

  const calendarDays = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const recMap = new Map(records.map((r) => [r.date, r]));
    const holMap = new Map(holidays.map((h) => [h.date, h]));
    const items = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${month}-${String(d).padStart(2, '0')}`;
      const dow = new Date(`${key}T12:00:00+05:30`).getDay();
      const rec = recMap.get(key);
      const hol = holMap.get(key);
      const status = rec?.status || (hol ? 'Public Holiday' : dow === 0 ? 'Weekly Holiday' : '—');
      items.push({ day: d, date: key, status, rec, hol });
    }
    return items;
  }, [month, records, holidays]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">My Attendance History</h1>
          <p className="text-xs text-[#64748B] dark:text-white/55">
            Monthly calendar, timestamps, captured photos, CSV export, and correction requests.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-xs font-semibold"
          />
          <button
            type="button"
            onClick={() => setCorrOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold"
          >
            Request Correction
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06]"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Monthly Calendar */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">Monthly Attendance Calendar ({month})</h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {calendarDays.map((item) => {
            const tone =
              item.status === 'Present'
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : item.status === 'Half Day' || item.status === 'Late'
                  ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300'
                  : item.status === 'Absent' || item.status === 'Incomplete'
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                    : item.status === 'On Leave' || item.status === 'Public Holiday'
                      ? 'bg-[#9E1B42]/10 border-[#9E1B42]/25 text-[#9E1B42] dark:text-[#F28C97]'
                      : 'bg-[#F4F7FC] dark:bg-white/[0.03] border-[#E5EAF2] dark:border-white/[0.06] text-[#64748B] dark:text-white/50';
            return (
              <div key={item.date} className={`p-2 rounded-xl border text-center ${tone}`}>
                <div className="font-bold text-xs">{item.day}</div>
                <div className="text-[10px] truncate mt-0.5">{item.hol?.name || item.status}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Records Table */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">Date-wise Attendance Records</h2>
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading records...</p>
        ) : records.length === 0 ? (
          <p className="text-xs text-[#64748B] py-6 text-center">No attendance records for {month}.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase text-[#64748B] dark:text-white/50 border-b border-[#E5EAF2] dark:border-white/[0.08]">
                <tr>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3">Clock In</th>
                  <th className="py-2.5 pr-3">Clock Out</th>
                  <th className="py-2.5 pr-3">Hours</th>
                  <th className="py-2.5">Photo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/[0.06]">
                {records.map((r) => (
                  <tr key={r.id || r._id}>
                    <td className="py-3 pr-3 font-semibold whitespace-nowrap">{formatDate(r.date)}</td>
                    <td className="py-3 pr-3"><StatusBadge status={r.status} /></td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {r.checkIn ? new Date(r.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {r.checkOut ? new Date(r.checkOut).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td className="py-3 pr-3 font-semibold">{r.workingHours ? `${r.workingHours} hrs` : '—'}</td>
                    <td className="py-3">
                      {r.clockInPhotoUrl ? (
                        <a href={apiAssetUrl(r.clockInPhotoUrl)} target="_blank" rel="noreferrer" className="text-[#9E1B42] dark:text-[#E15B64] inline-flex items-center gap-1 hover:underline">
                          <Camera className="w-3.5 h-3.5" /> View
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Correction Requests */}
      {corrections.length > 0 && (
        <div className={`${cardCls} p-5 space-y-2.5`}>
          <h2 className="font-heading font-bold text-sm">My Correction Requests</h2>
          {corrections.map((c) => (
            <div key={c.id || c._id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold">{formatDate(c.date)}</span> · <span>{c.correctionType}</span>
                <p className="text-[11px] text-[#64748B] dark:text-white/55">{c.reason}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>
      )}

      <AdminModal isOpen={corrOpen} onClose={() => setCorrOpen(false)} title="Request Attendance Correction">
        <form onSubmit={handleCorrSubmit} className="space-y-3 text-xs">
          <div>
            <label className={labelCls}>Date *</label>
            <input type="date" required className={inputCls} value={corrForm.date} onChange={(e) => setCorrForm({ ...corrForm, date: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Correction Type *</label>
            <CustomSelect
              searchable={false}
              value={corrForm.correctionType}
              onChange={(val) => setCorrForm({ ...corrForm, correctionType: val })}
              options={['Missed Clock-In', 'Missed Clock-Out', 'Wrong Time', 'Work From Field']}
            />
          </div>
          <div>
            <label className={labelCls}>Reason *</label>
            <textarea required rows={3} className={inputCls} value={corrForm.reason} onChange={(e) => setCorrForm({ ...corrForm, reason: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCorrOpen(false)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" disabled={savingCorr} className="px-5 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">
              {savingCorr ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
