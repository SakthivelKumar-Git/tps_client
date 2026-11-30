import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogIn,
  LogOut,
  Clock,
  CalendarCheck,
  Receipt,
  Wrench,
  Bell,
  Wallet,
  FileText,
  Printer,
  Upload,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Save,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth, getHomeRouteForUser } from '../../context/AuthContext';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatCurrency, formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';
import { handleNotificationNavigation } from '../../utils/notificationNav';
import { isPushSupported, requestAndRegisterPush } from '../../utils/pushNotifications';

// ==================== /employee/home ====================
export function EmployeeHomePage() {
  const { user, isHrFeatureEnabled } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attAction, setAttAction] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getEmployeeDashboard();
      setData(res);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, []);

  const handleCheckIn = async () => {
    setAttAction(true);
    try {
      await api.checkInAttendance();
      toast.success('Attendance check-in recorded!');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Check-in failed');
    } finally {
      setAttAction(false);
    }
  };

  const handleCheckOut = async () => {
    setAttAction(true);
    try {
      const res = await api.checkOutAttendance();
      toast.success(res.message || 'Checked out cleanly!');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Check-out failed');
    } finally {
      setAttAction(false);
    }
  };

  const todayAtt = data?.attendance?.today;
  const monthly = data?.attendance?.monthlySummary || {};

  return (
    <div className="space-y-5">
      {/* Welcome Header Card */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#082B55] via-[#0757C8] to-[#6255F5] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-blue-200">
            {data?.profile?.employeeId || user?.employeeId || 'STAFF'} · {data?.profile?.designation || user?.designation}
          </div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">
            Welcome back, {data?.profile?.name || user?.name}
          </h1>
          <p className="text-xs text-blue-100/90">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {isHrFeatureEnabled && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!todayAtt ? (
              <button
                type="button"
                disabled={attAction || loading}
                onClick={handleCheckIn}
                className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" /> {attAction ? 'Recording...' : 'Check In Now'}
              </button>
            ) : !todayAtt.checkOut ? (
              <button
                type="button"
                disabled={attAction}
                onClick={handleCheckOut}
                className="px-5 py-3 rounded-2xl bg-[#FF8A24] hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" /> {attAction ? 'Recording...' : 'Check Out'}
              </button>
            ) : (
              <div className="px-4 py-2.5 rounded-2xl bg-white/15 text-xs font-semibold">
                Completed Shift ({todayAtt.workingHours} hrs)
              </div>
            )}
          </div>
        )}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {isHrFeatureEnabled ? (
          <>
            <Link to="/employee/attendance" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
              <div className="flex items-center justify-between text-xs text-[#64748B]"><span>Today Status</span><Clock className="w-4 h-4 text-[#6255F5]" /></div>
              <div className="font-heading font-bold text-lg">{loading ? '...' : todayAtt?.status || 'Not Checked In'}</div>
              <div className="text-[11px] text-[#64748B]">
                {todayAtt?.checkIn ? `In: ${new Date(todayAtt.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Tap Check In above'}
              </div>
            </Link>

            <Link to="/employee/attendance" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
              <div className="flex items-center justify-between text-xs text-[#64748B]"><span>Present (Month)</span><CalendarCheck className="w-4 h-4 text-emerald-600" /></div>
              <div className="font-heading font-bold text-lg text-emerald-600">{loading ? '...' : `${monthly.presentDays || 0} days`}</div>
              <div className="text-[11px] text-[#64748B]">Half: {monthly.halfDays || 0} · Leave: {monthly.leaveDays || 0}</div>
            </Link>
          </>
        ) : (
          <>
            <Link to="/admin/leads" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
              <div className="flex items-center justify-between text-xs text-[#64748B]"><span>My Leads</span><Clock className="w-4 h-4 text-[#6255F5]" /></div>
              <div className="font-heading font-bold text-lg">{loading ? '...' : data?.assignedLeads?.length || 0}</div>
              <div className="text-[11px] text-[#64748B]">Assigned pipeline records</div>
            </Link>

            <Link to="/admin/followups" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
              <div className="flex items-center justify-between text-xs text-[#64748B]"><span>Upcoming Follow-ups</span><CalendarCheck className="w-4 h-4 text-emerald-600" /></div>
              <div className="font-heading font-bold text-lg text-emerald-600">{loading ? '...' : data?.assignedFollowUps?.length || 0}</div>
              <div className="text-[11px] text-[#64748B]">Scheduled calls &amp; visits</div>
            </Link>
          </>
        )}

        <Link to="/employee/services" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B]"><span>Assigned Services</span><Wrench className="w-4 h-4 text-blue-600" /></div>
          <div className="font-heading font-bold text-lg">{loading ? '...' : (data?.assignedServices?.length || 0) + (data?.assignedEnquiries?.length || 0)}</div>
          <div className="text-[11px] text-[#64748B]">Active tickets &amp; bookings</div>
        </Link>

        <Link to="/employee/expenses" className={`${cardCls} p-4 space-y-1 hover:border-[#6255F5]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B]"><span>Pending Expenses</span><Receipt className="w-4 h-4 text-[#FF8A24]" /></div>
          <div className="font-heading font-bold text-lg text-[#FF8A24]">{loading ? '...' : formatCurrency(data?.pendingExpensesTotal || 0)}</div>
          <div className="text-[11px] text-[#64748B]">{data?.pendingExpensesCount || 0} claims awaiting review</div>
        </Link>
      </div>

      {/* Assigned Services + Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-base">Assigned Service Jobs</h2>
            <Link to="/employee/services" className="text-xs font-semibold text-[#6255F5]">View All &rarr;</Link>
          </div>
          <div className="space-y-2.5">
            {(data?.assignedServices || []).slice(0, 4).map((b) => (
              <div key={b.id} className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-[#6255F5]">{b.bookingId} · {b.serviceType}</div>
                  <div className="font-semibold text-xs truncate">{b.customerName} — {b.city}</div>
                  <div className="text-[11px] text-[#64748B]">{formatDate(b.appointmentDate)} · {b.appointmentTime}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
            {(data?.assignedServices || []).length === 0 && (
              <p className="text-xs text-[#64748B] py-4 text-center">No active service bookings assigned.</p>
            )}
          </div>
        </div>

        <div className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-base">Notifications &amp; Follow-ups</h2>
            <Link to="/employee/notifications" className="text-xs font-semibold text-[#6255F5]">All Alerts &rarr;</Link>
          </div>
          <div className="space-y-2.5">
            {(data?.recentNotifications || []).slice(0, 5).map((n) => (
              <div key={n.id} className="p-3 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] text-xs space-y-0.5">
                <div className="font-semibold flex items-center justify-between gap-2">
                  <span className="truncate">{n.title}</span>
                  <span className="text-[10px] text-[#64748B] shrink-0">{formatDate(n.createdAt)}</span>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== /employee/services ====================
export function EmployeeServicesPage() {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [services, setServices] = useState({ bookings: [], enquiries: [] });
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState(null);
  const [kind, setKind] = useState('booking');
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [workPerformed, setWorkPerformed] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMyServices();
      setServices(data || { bookings: [], enquiries: [] });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load assigned services');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, []);

  const handleProgressSave = async (e) => {
    e.preventDefault();
    if (!activeItem || saving) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('kind', kind);
      fd.append('status', status);
      if (notes) fd.append('notes', notes);
      if (workPerformed) fd.append('workPerformed', workPerformed);
      if (imageFile) fd.append('serviceImage', imageFile);

      await api.updateMyServiceProgress(activeItem.id, fd);
      toast.success('Service progress saved!');
      setActiveItem(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update service progress');
    } finally {
      setSaving(false);
    }
  };

  const canUpdate = hasPermission('services.updateStatus');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Assigned Services</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Field bookings and enquiries assigned to you. Add inspection notes, photos, or mark work completed.
        </p>
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading assigned services...</div>
      ) : (
        <div className="space-y-4">
          {services.bookings?.length === 0 && services.enquiries?.length === 0 && (
            <div className={`${cardCls} p-10 text-center text-xs text-[#64748B]`}>
              No services or bookings currently assigned to your account.
            </div>
          )}

          {/* Responsive Cards on Mobile + Detailed Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(services.bookings || []).map((b) => (
              <div key={b.id} className={`${cardCls} p-5 space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-xs text-[#6255F5]">{b.bookingId}</span>
                    <h3 className="font-heading font-bold text-base">{b.customerName}</h3>
                    <p className="text-xs text-[#64748B]">{b.phone} · {b.serviceAddress || b.city}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530]">
                  <div><span className="text-[#64748B] block">Service Type</span><strong>{b.serviceType}</strong></div>
                  <div><span className="text-[#64748B] block">Product / Brand</span><strong>{b.product || b.brand || '—'}</strong></div>
                  <div><span className="text-[#64748B] block">Appointment</span><strong>{formatDate(b.appointmentDate)}</strong></div>
                  <div><span className="text-[#64748B] block">Time Slot</span><strong>{b.appointmentTime}</strong></div>
                </div>
                {canUpdate && (
                  <button
                    type="button"
                    onClick={() => {
                      setKind('booking');
                      setActiveItem(b);
                      setStatus(b.status);
                      setNotes('');
                      setWorkPerformed('');
                      setImageFile(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#6255F5] hover:bg-[#5245E5] text-white text-xs font-semibold"
                  >
                    Update Progress / Complete Job
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminModal
        isOpen={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={`Update Service — ${activeItem?.bookingId || activeItem?.enquiryId || ''}`}
      >
        <form onSubmit={handleProgressSave} className="space-y-3.5">
          <div>
            <label className={labelCls}>Service Status</label>
            <CustomSelect
              searchable={false}
              value={status}
              onChange={(val) => setStatus(val)}
              options={['Confirmed', 'Technician Assigned', 'In Progress', 'Completed', 'Rescheduled']}
            />
          </div>
          {status === 'Completed' && (
            <div>
              <label className={labelCls}>Work Performed Summary *</label>
              <textarea
                required
                rows={2}
                className={inputCls}
                placeholder="Describe repairs, parts replaced, and testing completed..."
                value={workPerformed}
                onChange={(e) => setWorkPerformed(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className={labelCls}>Service Notes</label>
            <textarea rows={2} className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add inspection observations..." />
          </div>
          <div>
            <label className={labelCls}>Upload Site / Service Image (Optional)</label>
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#E5EAF2] dark:border-[#30313D] text-xs cursor-pointer">
              <Upload className="w-4 h-4 text-[#6255F5]" />
              <span className="truncate">{imageFile ? imageFile.name : 'Choose JPG/PNG photo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActiveItem(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
              {saving ? 'Saving...' : 'Save Progress'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

// ==================== /employee/attendance ====================
export function EmployeeAttendancePage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAttendanceToday();
      setData(res);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load attendance');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (type) => {
    setBusy(true);
    try {
      const res = type === 'in' ? await api.checkInAttendance() : await api.checkOutAttendance();
      toast.success(res.message);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Attendance action failed');
    } finally {
      setBusy(false);
    }
  };

  const today = data?.today;
  const sum = data?.summary || {};

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Attendance</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Daily check-in/check-out punch tracking, working hours, and monthly attendance history.
        </p>
      </div>

      <div className={`${cardCls} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div className="space-y-1">
          <div className="text-xs text-[#64748B]">Today: {new Date().toLocaleDateString('en-IN')}</div>
          <div className="font-heading font-bold text-xl">{today?.status || 'Not Checked In Yet'}</div>
          <div className="text-xs text-[#64748B]">
            {today?.checkIn && `Check In: ${new Date(today.checkIn).toLocaleTimeString('en-IN')}`}
            {today?.checkOut && ` · Check Out: ${new Date(today.checkOut).toLocaleTimeString('en-IN')} (${today.workingHours} hrs)`}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={busy || Boolean(today)}
            onClick={() => handleAction('in')}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <LogIn className="w-4 h-4" /> Check In
          </button>
          <button
            type="button"
            disabled={busy || !today || Boolean(today?.checkOut)}
            onClick={() => handleAction('out')}
            className="px-5 py-2.5 rounded-xl bg-[#FF8A24] hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <LogOut className="w-4 h-4" /> Check Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Present Days</div><div className="font-bold text-xl text-emerald-600 mt-1">{sum.presentDays || 0}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Half Days</div><div className="font-bold text-xl text-amber-500 mt-1">{sum.halfDays || 0}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Leave Days</div><div className="font-bold text-xl text-blue-600 mt-1">{sum.leaveDays || 0}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Total Hours</div><div className="font-bold text-xl text-[#6255F5] mt-1">{sum.totalHours || 0} hrs</div></div>
      </div>

      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-base">Monthly Attendance Log</h2>
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading logs...</p>
        ) : (
          <div className="space-y-2">
            {(data?.history || []).map((rec) => (
              <div key={rec.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold">{rec.date}</span>
                  <span className="text-[#64748B] ml-2">
                    In: {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    {' · '}
                    Out: {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{rec.workingHours || 0} hrs</span>
                  <StatusBadge status={rec.status} />
                </div>
              </div>
            ))}
            {(data?.history || []).length === 0 && <p className="text-xs text-[#64748B]">No attendance entries logged this month.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== /employee/salary ====================
export function EmployeeSalaryPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMySalary().then(setData).finally(() => setLoading(false));
  }, []);

  const cur = data?.currentMonth || {};

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Salary Breakdown</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">Confidential personal compensation structure and pay history.</p>
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading salary details...</div>
      ) : (
        <>
          <div className={`${cardCls} p-6 space-y-4`}>
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#E5EAF2] dark:border-[#30313D] pb-3">
              <div>
                <div className="font-heading font-bold text-lg">{data?.name}</div>
                <div className="text-xs text-[#64748B]">{data?.employeeId} · {data?.designation} · Period {cur.payPeriod}</div>
              </div>
              <StatusBadge status={cur.paymentStatus || 'Pending'} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Basic Salary</div><div className="font-bold text-base mt-1">{formatCurrency(cur.basicSalary || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Allowances</div><div className="font-bold text-base mt-1">{formatCurrency(cur.allowances || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Incentives</div><div className="font-bold text-base mt-1">{formatCurrency(cur.incentives || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]"><div className="text-[#64748B]">Deductions</div><div className="font-bold text-base text-red-500 mt-1">- {formatCurrency(cur.deductions || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 col-span-2 sm:col-span-1"><div className="text-emerald-700 dark:text-emerald-300 font-semibold">Net Salary</div><div className="font-bold text-lg text-emerald-600 mt-1">{formatCurrency(cur.netSalary || 0)}</div></div>
            </div>
          </div>

          <div className={`${cardCls} p-5 space-y-2.5`}>
            <h2 className="font-heading font-bold text-sm">Monthly Payroll History</h2>
            {(data?.history || []).map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex justify-between items-center text-xs">
                <div><span className="font-bold">{p.payPeriod}</span> <span className="text-[#64748B]">· Net {formatCurrency(p.netSalary)}</span></div>
                <StatusBadge status={p.paymentStatus} />
              </div>
            ))}
            {(data?.history || []).length === 0 && <p className="text-xs text-[#64748B]">No processed payroll runs yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}

// ==================== /employee/payslips ====================
export function EmployeePayslipsPage() {
  const [slips, setSlips] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPayslips().then((list) => setSlips(list || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Payslips</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">View and download your official monthly salary slips.</p>
      </div>

      {loading ? (
        <div className="text-xs text-[#64748B]">Loading payslips...</div>
      ) : slips.length === 0 ? (
        <div className={`${cardCls} p-10 text-center text-xs text-[#64748B]`}>
          No official payslips issued to your account yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {slips.map((s) => (
            <div key={s.id} className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-bold text-[#6255F5]">{s.payslipId}</div>
                  <div className="font-heading font-bold text-lg">{s.payPeriod}</div>
                </div>
                <FileText className="w-5 h-5 text-[#6255F5]" />
              </div>
              <div className="text-xs text-[#64748B]">Net Pay: <strong className="text-emerald-600 text-sm">{formatCurrency(s.snapshot?.netSalary)}</strong></div>
              <button
                type="button"
                onClick={() => setSelected(s)}
                className="w-full py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> View / Download PDF
              </button>
            </div>
          ))}
        </div>
      )}

      <AdminModal isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={`Payslip ${selected?.payslipId || ''}`} maxWidth="max-w-lg">
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="border-b border-[#E5EAF2] dark:border-[#30313D] pb-3 flex justify-between items-center">
              <div>
                <div className="font-heading font-bold text-base">TRUE POWER SOLUTIONS</div>
                <div className="text-[#64748B]">Pay Period: {selected.payPeriod}</div>
              </div>
              <button type="button" onClick={() => window.print()} className="no-print px-3.5 py-2 rounded-xl bg-[#6255F5] text-white font-semibold inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5" /> Save / Print PDF
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>Name: <strong>{selected.employeeName}</strong></div>
              <div>Emp ID: <strong>{selected.employeeId}</strong></div>
              <div>Designation: <strong>{selected.designation}</strong></div>
              <div>Department: <strong>{selected.department}</strong></div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] space-y-1.5">
              <div className="flex justify-between"><span>Basic Salary</span><strong>{formatCurrency(selected.snapshot?.basicSalary)}</strong></div>
              <div className="flex justify-between"><span>Allowances</span><strong>{formatCurrency(selected.snapshot?.allowances)}</strong></div>
              <div className="flex justify-between"><span>Incentives</span><strong>{formatCurrency(selected.snapshot?.incentives)}</strong></div>
              <div className="flex justify-between text-red-500"><span>Deductions</span><strong>- {formatCurrency(selected.snapshot?.deductions)}</strong></div>
              <div className="border-t pt-2 flex justify-between font-bold text-sm text-emerald-600">
                <span>Net Salary</span><span>{formatCurrency(selected.snapshot?.netSalary)}</span>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}

// ==================== /employee/expenses ====================
export function EmployeeExpensesPage() {
  const toast = useToast();
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState(['Fuel', 'Travel', 'Food', 'Accommodation', 'Equipment', 'Spare Parts', 'Pump Service Expenses', 'Miscellaneous']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [petrolRate, setPetrolRate] = useState(5);
  const [form, setForm] = useState({
    title: '',
    expenseType: 'Other',
    kilometresTravelled: '',
    category: 'Travel',
    amount: '',
    gstAmount: '0',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    vendorPayee: '',
    referenceNumber: '',
    description: '',
    notes: ''
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, cats, expSettings] = await Promise.all([
        api.getExpenses(),
        api.getExpenseCategories().catch(() => []),
        api.getExpenseSettings().catch(() => null)
      ]);
      setExpenses(list || []);
      const activeNames = (cats || []).filter((c) => c.status !== 'Inactive').map((c) => c.name);
      if (activeNames.length) setCategories(activeNames);
      if (expSettings && typeof expSettings.petrolRatePerKm === 'number') {
        setPetrolRate(expSettings.petrolRatePerKm);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('totalAmount', String(Number(form.amount || 0) + Number(form.gstAmount || 0)));
      if (receipt) fd.append('receipt', receipt);
      await api.submitExpense(fd);
      toast.success('Expense claim submitted for approval!');
      setForm({
        title: '',
        expenseType: 'Other',
        kilometresTravelled: '',
        category: categories[0] || 'Travel',
        amount: '',
        gstAmount: '0',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'Cash',
        vendorPayee: '',
        referenceNumber: '',
        description: '',
        notes: ''
      });
      setReceipt(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit expense');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Expenses</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">Submit field travel, fuel, spare part, or customer visit expense claims with GST &amp; receipts.</p>
      </div>

      <form onSubmit={handleSubmit} className={`${cardCls} p-5 space-y-3.5`}>
        <h2 className="font-heading font-bold text-sm">Submit New Expense Claim</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelCls}>Expense Title *</label>
            <input required className={inputCls} placeholder="e.g. Fuel for Mettur visit" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <CustomSelect
              searchable={false}
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
              options={categories}
            />
          </div>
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
          {form.expenseType === 'Petrol' && (
            <div>
              <label className={labelCls}>Kilometres (₹{petrolRate}/km) *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                className={inputCls}
                value={form.kilometresTravelled}
                onChange={(e) => {
                  const km = Number(e.target.value || 0);
                  setForm({ ...form, kilometresTravelled: e.target.value, amount: km > 0 ? String((km * petrolRate).toFixed(2)) : '0' });
                }}
                placeholder="e.g. 25"
              />
            </div>
          )}
          <div>
            <label className={labelCls}>Expense Date *</label>
            <input type="date" required className={inputCls} value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Amount (₹) *</label>
            <input type="number" step="0.01" required min="1" readOnly={form.expenseType === 'Petrol' && Number(form.kilometresTravelled || 0) > 0} className={inputCls} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>GST / Tax (₹)</label>
            <input type="number" step="0.01" min="0" className={inputCls} value={form.gstAmount} onChange={(e) => setForm({ ...form, gstAmount: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Payment Method</label>
            <CustomSelect searchable={false} value={form.paymentMethod} onChange={(val) => setForm({ ...form, paymentMethod: val })} options={['Cash', 'UPI', 'Personal Card', 'Bank Transfer', 'Corporate Card', 'Other']} />
          </div>
          <div>
            <label className={labelCls}>Vendor / Payee</label>
            <input className={inputCls} value={form.vendorPayee} onChange={(e) => setForm({ ...form, vendorPayee: e.target.value })} placeholder="Fuel pump / shop" />
          </div>
          <div>
            <label className={labelCls}>Bill / Ref Number</label>
            <input className={inputCls} value={form.referenceNumber} onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })} />
          </div>
          <div className="flex flex-col justify-end">
            <div className="px-3 py-2 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] text-xs font-bold flex justify-between">
              <span>Total:</span>
              <span className="text-[#6255F5]">{formatCurrency(Number(form.amount || 0) + Number(form.gstAmount || 0))}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Description *</label>
            <input required className={inputCls} placeholder="Site visit travel, customer name, etc." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Bill / Receipt Upload (JPG/PNG/PDF)</label>
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#E5EAF2] dark:border-[#30313D] text-xs cursor-pointer">
              <Upload className="w-4 h-4 text-[#6255F5]" />
              <span className="truncate">{receipt ? receipt.name : 'Attach bill or receipt (max 5MB)'}</span>
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setReceipt(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
          {saving ? 'Submitting...' : 'Submit Claim'}
        </button>
      </form>

      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">My Claim History</h2>
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading claims...</p>
        ) : (
          <div className="space-y-2.5">
            {expenses.map((ex) => (
              <div key={ex.id} className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-[#6255F5]">{ex.expenseId} · {ex.title || ex.category} — {formatCurrency(ex.totalAmount || ex.amount)}</div>
                  <div className="text-[#64748B]">{ex.category} · {formatDate(ex.expenseDate)} · {ex.description}</div>
                  {ex.rejectionReason && <div className="text-rose-500 text-[11px] font-semibold">Reason: {ex.rejectionReason}</div>}
                  {ex.receiptUrl && (
                    <a href={ex.receiptUrl} target="_blank" rel="noreferrer" className="text-[#0757C8] underline font-semibold text-[11px]">
                      View Receipt
                    </a>
                  )}
                </div>
                <StatusBadge status={ex.approvalStatus} />
              </div>
            ))}
            {expenses.length === 0 && <p className="text-xs text-[#64748B]">No expense claims submitted yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== /employee/notifications ====================
export function EmployeeNotificationsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const { hasAnyPermission } = useAuth();
  const [list, setList] = useState([]);
  const [prefs, setPrefs] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [res, prefRes] = await Promise.all([
        api.getNotifications(),
        api.getNotificationPreferences().catch(() => null)
      ]);
      setList(res?.data || []);
      if (prefRes) setPrefs(prefRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.markAllNotificationsRead();
    load();
  };

  const handleEnablePush = async () => {
    const res = await requestAndRegisterPush();
    if (res.ok) {
      toast.success('Browser/Mobile push notifications enabled!');
    } else {
      toast.warning(res.message);
    }
  };

  const savePref = async (patch) => {
    const next = await api.updateNotificationPreferences(patch);
    setPrefs(next.data);
    toast.success('Notification preferences updated');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-heading font-bold text-2xl">Notifications &amp; Push Alerts</h1>
          <p className="text-xs text-[#64748B]">Follow-up reminders, service assignments, AMC expiries, and expense alerts.</p>
        </div>
        <div className="flex items-center gap-2">
          {isPushSupported() && (
            <button type="button" onClick={handleEnablePush} className="px-3.5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold">
              Enable Device Push
            </button>
          )}
          <button type="button" onClick={markAll} className="px-3.5 py-2 rounded-xl border text-xs font-semibold">
            Mark All Read
          </button>
        </div>
      </div>

      {prefs && (
        <div className={`${cardCls} p-4 flex flex-wrap items-center gap-4 text-xs`}>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyFollowUps)} onChange={(e) => savePref({ notifyFollowUps: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Follow-up Reminders</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyServiceAssignments)} onChange={(e) => savePref({ notifyServiceAssignments: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Service Assignments</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyExpenseUpdates)} onChange={(e) => savePref({ notifyExpenseUpdates: e.target.checked })} className="rounded accent-[#6255F5]" />
            <span>Expense Updates</span>
          </label>
        </div>
      )}

      <div className="space-y-2.5">
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading notifications...</p>
        ) : list.length === 0 ? (
          <div className={`${cardCls} p-8 text-center text-xs text-[#64748B]`}>No notifications right now.</div>
        ) : (
          list.map((n) => (
            <button
              key={n.id || n._id}
              type="button"
              onClick={() =>
                handleNotificationNavigation(n, {
                  pathname: '/employee/notifications',
                  navigate,
                  hasAnyPermission,
                  toast,
                  onMarkedRead: (id) =>
                    setList((prev) => prev.map((x) => ((x.id || x._id) === id ? { ...x, isRead: true } : x)))
                })
              }
              className={`w-full text-left ${cardCls} p-4 flex items-start justify-between gap-3 hover:border-[#6255F5]/40 transition-colors ${!n.isRead ? 'border-[#6255F5]/40' : 'opacity-80'}`}
            >
              <div>
                <div className="font-bold text-xs">{n.title}</div>
                <div className="text-xs text-[#64748B] mt-0.5">{n.message}</div>
              </div>
              <span className="text-[11px] text-[#64748B] shrink-0">{formatDate(n.createdAt)}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

// ==================== /employee/profile ====================
export function EmployeeProfilePage() {
  const { user, applySessionUpdate } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({ name, phone });
      applySessionUpdate(res.token, res.user);
      toast.success('Personal profile updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Profile</h1>
        <p className="text-xs text-[#64748B]">Review employment identity and update authorised contact information.</p>
      </div>
      <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530]">
          <div><span className="text-[#64748B] block">Employee ID</span><strong>{user?.employeeId || '—'}</strong></div>
          <div><span className="text-[#64748B] block">Access Role</span><strong className="text-[#6255F5]">{user?.role}</strong></div>
          <div><span className="text-[#64748B] block">Designation</span><strong>{user?.designation}</strong></div>
          <div><span className="text-[#64748B] block">Department</span><strong>{user?.department}</strong></div>
        </div>
        <div><label className={labelCls}>Full Name</label><input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className={labelCls}>Email (read-only)</label><input disabled className={inputCls} value={user?.email || ''} /></div>
        <div><label className={labelCls}>Phone Number</label><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Update Contact Details'}
        </button>
      </form>
    </div>
  );
}

// ==================== /employee/change-password ====================
export function EmployeeChangePasswordPage() {
  const { user, applySessionUpdate } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (newPassword.length < 8 || !/^(?=.*[A-Za-z])(?=.*[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).+$/.test(newPassword)) {
      toast.error('Password must be 8+ chars with letters and at least one number or symbol.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Confirm password does not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      applySessionUpdate(res.token, res.user);
      toast.success('Password updated! Redirecting to your workspace...');
      setTimeout(() => navigate(getHomeRouteForUser(res.user), { replace: true }), 400);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <div>
        <h1 className="font-heading font-bold text-2xl">Change Password</h1>
        <p className="text-xs text-[#64748B]">Update your account password to keep your workspace secure.</p>
      </div>

      {user?.mustChangePassword && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>Security Policy Action Required:</strong> You signed in using an initial temporary password. Set your personal strong password now to continue.
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className={`${cardCls} p-6 space-y-4`}>
        <div>
          <label className={labelCls}>Current / Temporary Password *</label>
          <input required type={showPwd ? 'text' : 'password'} className={inputCls} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>New Password * (min 8 chars, letters + numbers/symbols)</label>
          <div className="relative">
            <input required minLength={8} type={showPwd ? 'text' : 'password'} className={`${inputCls} pr-10`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div>
          <label className={labelCls}>Confirm New Password *</label>
          <input required minLength={8} type={showPwd ? 'text' : 'password'} className={inputCls} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </div>
        <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-[#6255F5] text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          <span>{saving ? 'Updating Password...' : 'Save New Password'}</span>
        </button>
      </form>
    </div>
  );
}
