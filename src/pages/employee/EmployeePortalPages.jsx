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
  Loader2,
  Check,
  Mail,
  Trash2
} from 'lucide-react';
import { api, apiAssetUrl } from '../../services/api';
import { useAuth, getHomeRouteForUser } from '../../context/AuthContext';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import AttendanceCameraModal from '../../components/employee/AttendanceCameraModal';
import { useToast } from '../../components/admin/FeedbackModals';
import { AdminModal } from '../../components/admin/AdminModal';
import { formatCurrency, formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';
import { handleNotificationNavigation } from '../../utils/notificationNav';
import { getNotificationCategory } from '../../components/employee/NotificationCentreDrawer';
import { isPushSupported, requestAndRegisterPush } from '../../utils/pushNotifications';

// ==================== /employee/home ====================
export function EmployeeHomePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [attData, setAttData] = useState(null);
  const [leaveBal, setLeaveBal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attAction, setAttAction] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [earlyConfirm, setEarlyConfirm] = useState(null);
  const [nowTick, setNowTick] = useState(Date.now());

  const isSuperAdmin = user?.role === 'Super Admin';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, todayRes, balRes] = await Promise.all([
        api.getEmployeeDashboard(),
        api.getAttendanceToday().catch(() => null),
        api.getLeaveBalance().catch(() => null)
      ]);
      setData(dashRes);
      setAttData(todayRes);
      setLeaveBal(balRes);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const todayAtt = attData?.today || data?.attendance?.today;
  const monthly = attData?.monthlySummary || data?.attendance?.monthlySummary || {};
  const shift = attData?.shiftConfig || {};
  const requiredHours = Number(shift.requiredWorkingHours || 8);
  const requiredMinutes = requiredHours * 60;

  let elapsedMinutes = 0;
  if (todayAtt?.checkIn && todayAtt?.checkOut) {
    elapsedMinutes = Math.round(Number(todayAtt.workingHours || 0) * 60);
  } else if (todayAtt?.checkIn) {
    elapsedMinutes = Math.max(0, Math.floor((nowTick - new Date(todayAtt.checkIn).getTime()) / 60000));
  }

  const handleCameraCheckIn = async ({ photoUrl, cameraException, exceptionReason }) => {
    setAttAction(true);
    try {
      await api.checkInAttendance({ photoUrl, cameraException, exceptionReason });
      toast.success('Clock-in recorded with server timestamp!');
      setCameraOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Clock-in failed');
    } finally {
      setAttAction(false);
    }
  };

  const executeCheckOut = async (confirmEarly = false) => {
    setAttAction(true);
    try {
      const res = await api.checkOutAttendance({ confirmEarly });
      if (res?.requiresConfirmation) {
        setEarlyConfirm(res);
        return;
      }
      toast.success(res?.message || 'Clocked out cleanly!');
      setEarlyConfirm(null);
      load();
    } catch (err) {
      if (err?.response?.data?.requiresConfirmation) {
        setEarlyConfirm(err.response.data);
        return;
      }
      toast.error(err?.response?.data?.message || 'Clock-out failed');
    } finally {
      setAttAction(false);
    }
  };

  const handleCheckOutClick = () => {
    if (elapsedMinutes < requiredMinutes) {
      const h = Math.floor(elapsedMinutes / 60);
      const m = elapsedMinutes % 60;
      setEarlyConfirm({
        completedHours: h,
        completedMinutes: m,
        requiredHours
      });
      return;
    }
    executeCheckOut(false);
  };

  const totalHours = Number(monthly.totalWorkingHours || 0);
  const workedDaysCount = Math.max(1, Number(monthly.presentDays || 0) + Number(monthly.halfDays || 0));
  const avgHours = monthly.presentDays || monthly.halfDays ? (totalHours / workedDaysCount).toFixed(1) : '0.0';
  const totalTrackedDays = Number(monthly.presentDays || 0) + Number(monthly.halfDays || 0) + Number(monthly.absentDays || 0);
  const attendancePct = totalTrackedDays > 0
    ? Math.round(((Number(monthly.presentDays || 0) + Number(monthly.halfDays || 0) * 0.5) / totalTrackedDays) * 100)
    : 0;
  const leaveSummary = leaveBal?.summary || {};

  return (
    <div className="space-y-5">
      {/* Welcome & Attendance Clock-In/Out Hero Card */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#8C1D40] via-[#A6244C] to-[#C83B5E] text-white shadow-[0_12px_32px_rgba(158,27,66,0.35)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-rose-200">
            {data?.profile?.employeeId || user?.employeeId || 'STAFF'} · {data?.profile?.designation || user?.designation}
          </div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">
            Welcome back, {data?.profile?.name || user?.name}
          </h1>
          <p className="text-xs text-rose-100/90">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isSuperAdmin ? (
            <div className="px-4 py-2.5 rounded-2xl bg-white/15 border border-white/20 text-xs font-semibold">
              Super Admin · Excluded from regular attendance
            </div>
          ) : !todayAtt?.checkIn ? (
            <button
              type="button"
              disabled={attAction || loading}
              onClick={() => setCameraOpen(true)}
              className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg disabled:opacity-60 transition-colors"
            >
              <LogIn className="w-4 h-4" /> {attAction ? 'Recording...' : 'Clock In (Camera)'}
            </button>
          ) : !todayAtt.checkOut ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {todayAtt.clockInPhotoUrl && (
                <img
                  src={apiAssetUrl(todayAtt.clockInPhotoUrl)}
                  alt="Clock-in"
                  className="w-10 h-10 rounded-xl object-cover border-2 border-white/40"
                />
              )}
              <div className="px-3.5 py-2 rounded-2xl bg-white/15 text-xs">
                <div className="text-[10px] text-rose-100">Elapsed ({formatHMFromMinutes(elapsedMinutes)} / {requiredHours}h)</div>
                <div className="font-bold">
                  In: {new Date(todayAtt.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <button
                type="button"
                disabled={attAction}
                onClick={handleCheckOutClick}
                className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg disabled:opacity-60 transition-colors"
              >
                <LogOut className="w-4 h-4" /> {attAction ? 'Recording...' : 'Clock Out'}
              </button>
            </div>
          ) : (
            <div className="px-4 py-2.5 rounded-2xl bg-white/15 border border-white/20 text-xs font-semibold">
              Shift Completed · {todayAtt.workingHours} hrs ({todayAtt.status})
            </div>
          )}
        </div>
      </div>

      {/* 8 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link to="/employee/attendance" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Today&apos;s Status</span><Clock className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" /></div>
          <div className="font-heading font-bold text-lg">{loading ? '...' : isSuperAdmin ? 'Exempt' : todayAtt?.status || 'Not Clocked In'}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">
            {todayAtt?.checkIn ? `In: ${new Date(todayAtt.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Tap Clock In above'}
          </div>
        </Link>

        <Link to="/employee/attendance-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Present (Month)</span><CalendarCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></div>
          <div className="font-heading font-bold text-lg text-emerald-600 dark:text-emerald-400">{loading ? '...' : `${monthly.presentDays || 0} days`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Attendance rate: {attendancePct}%</div>
        </Link>

        <Link to="/employee/attendance-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Absent (Month)</span><AlertTriangle className="w-4 h-4 text-rose-500" /></div>
          <div className="font-heading font-bold text-lg text-rose-500">{loading ? '...' : `${monthly.absentDays || 0} days`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Incomplete: {monthly.incompleteDays || 0}</div>
        </Link>

        <Link to="/employee/attendance-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Half Days (Month)</span><Clock className="w-4 h-4 text-amber-500" /></div>
          <div className="font-heading font-bold text-lg text-amber-500">{loading ? '...' : `${monthly.halfDays || 0} days`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">On Leave: {monthly.leaveDays || 0}</div>
        </Link>

        <Link to="/employee/attendance-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Total Working Hours</span><Clock className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" /></div>
          <div className="font-heading font-bold text-lg">{loading ? '...' : `${totalHours.toFixed(1)} hrs`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Current month logged</div>
        </Link>

        <Link to="/employee/attendance-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Average Hours / Day</span><CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></div>
          <div className="font-heading font-bold text-lg">{loading ? '...' : `${avgHours} hrs`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Target: {requiredHours} hrs/day</div>
        </Link>

        <Link to="/employee/leaves" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Available Leave Balance</span><CalendarCheck className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" /></div>
          <div className="font-heading font-bold text-lg text-[#9E1B42] dark:text-[#E15B64]">{loading ? '...' : `${leaveSummary.totalAvailable ?? 0} days`}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Allocated: {leaveSummary.totalAllocated ?? 0} · Used: {leaveSummary.totalUsed ?? 0}</div>
        </Link>

        <Link to="/employee/leave-history" className={`${cardCls} p-4 space-y-1 hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors`}>
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-white/55"><span>Pending Leaves</span><Receipt className="w-4 h-4 text-amber-500" /></div>
          <div className="font-heading font-bold text-lg text-amber-500">{loading ? '...' : leaveSummary.pendingCount ?? 0}</div>
          <div className="text-[11px] text-[#64748B] dark:text-white/50">Expenses pending: {formatCurrency(data?.pendingExpensesTotal || 0)}</div>
        </Link>
      </div>

      {/* Attendance Analytics Summary */}
      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading font-bold text-base">Monthly Attendance Analytics</h2>
            <p className="text-[11px] text-[#64748B] dark:text-white/50">
              Live attendance rate, working hours &amp; leave distribution
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link to="/employee/attendance-history" className="text-[#9E1B42] dark:text-[#E15B64] hover:underline">
              Attendance History &rarr;
            </Link>
            <Link to="/employee/leaves" className="text-[#9E1B42] dark:text-[#E15B64] hover:underline">
              Apply Leave &rarr;
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {[
            { label: 'Present', count: monthly.presentDays || 0, color: 'bg-emerald-500', pct: totalTrackedDays ? Math.round(((monthly.presentDays || 0) / totalTrackedDays) * 100) : 0 },
            { label: 'Half Day', count: monthly.halfDays || 0, color: 'bg-amber-500', pct: totalTrackedDays ? Math.round(((monthly.halfDays || 0) / totalTrackedDays) * 100) : 0 },
            { label: 'Absent', count: monthly.absentDays || 0, color: 'bg-rose-500', pct: totalTrackedDays ? Math.round(((monthly.absentDays || 0) / totalTrackedDays) * 100) : 0 },
            { label: 'On Leave', count: monthly.leaveDays || 0, color: 'bg-[#9E1B42]', pct: Math.min(100, (monthly.leaveDays || 0) * 10) },
          ].map((bar) => (
            <div key={bar.label} className="p-3 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] space-y-2">
              <div className="flex justify-between font-semibold">
                <span>{bar.label}</span>
                <span>{bar.count}d</span>
              </div>
              <div className="h-2 rounded-full bg-[#E5EAF2] dark:bg-white/[0.08] overflow-hidden">
                <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Camera Clock-In Modal */}
      <AttendanceCameraModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptureComplete={handleCameraCheckIn}
      />

      {/* 8-Hour Early Clock-Out Confirmation Dialog */}
      <AdminModal
        isOpen={Boolean(earlyConfirm)}
        onClose={() => setEarlyConfirm(null)}
        title="Early Clock-Out Confirmation"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#0E1E2E] dark:text-white/90 leading-relaxed">
            Your working hours are not complete. You have completed{' '}
            <strong>{earlyConfirm?.completedHours ?? Math.floor(elapsedMinutes / 60)} hours</strong> and{' '}
            <strong>{earlyConfirm?.completedMinutes ?? (elapsedMinutes % 60)} minutes</strong> out of the required{' '}
            <strong>{earlyConfirm?.requiredHours ?? requiredHours} hours</strong>. Do you want to clock out anyway?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEarlyConfirm(null)}
              className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] font-semibold"
            >
              Continue Working
            </button>
            <button
              type="button"
              disabled={attAction}
              onClick={() => executeCheckOut(true)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              {attAction ? 'Clocking Out...' : 'Clock Out Anyway'}
            </button>
          </div>
        </div>
      </AdminModal>

      {/* Assigned Service Jobs (Full-width responsive grid; Notifications moved to Global Bell Drawer) */}
      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-heading font-bold text-base">Assigned Service Jobs</h2>
            <p className="text-[11px] text-[#64748B] dark:text-white/50">
              Your active service bookings and scheduled field visits
            </p>
          </div>
          <Link to="/employee/services" className="text-xs font-semibold text-[#9E1B42] dark:text-[#E15B64] hover:underline shrink-0">
            View All &rarr;
          </Link>
        </div>
        {(data?.assignedServices || []).length === 0 ? (
          <p className="text-xs text-[#64748B] dark:text-white/50 py-6 text-center rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.03] border border-transparent dark:border-white/[0.06]">
            No active service bookings assigned.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(data?.assignedServices || []).slice(0, 6).map((b) => (
              <div key={b.id} className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-xs text-[#9E1B42] dark:text-[#E15B64] truncate">{b.bookingId} · {b.serviceType}</div>
                  <div className="font-semibold text-xs truncate">{b.customerName} — {b.city}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-white/50">{formatDate(b.appointmentDate)} · {b.appointmentTime}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        )}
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
                    <span className="font-bold text-xs text-[#9E1B42] dark:text-[#E15B64]">{b.bookingId}</span>
                    <h3 className="font-heading font-bold text-base">{b.customerName}</h3>
                    <p className="text-xs text-[#64748B] dark:text-white/55">{b.phone} · {b.serviceAddress || b.city}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]">
                  <div><span className="text-[#64748B] dark:text-white/50 block">Service Type</span><strong>{b.serviceType}</strong></div>
                  <div><span className="text-[#64748B] dark:text-white/50 block">Product / Brand</span><strong>{b.product || b.brand || '—'}</strong></div>
                  <div><span className="text-[#64748B] dark:text-white/50 block">Appointment</span><strong>{formatDate(b.appointmentDate)}</strong></div>
                  <div><span className="text-[#64748B] dark:text-white/50 block">Time Slot</span><strong>{b.appointmentTime}</strong></div>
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
                    className="w-full py-2.5 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold transition-colors shadow-sm"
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
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#E5EAF2] dark:border-white/[0.12] text-xs cursor-pointer hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors">
              <Upload className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
              <span className="truncate">{imageFile ? imageFile.name : 'Choose JPG/PNG photo'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActiveItem(null)} className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold transition-colors">
              {saving ? 'Saving...' : 'Save Progress'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

// ==================== /employee/attendance ====================
function formatHMFromMinutes(totalMin) {
  const safe = Math.max(0, Math.floor(totalMin || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function EmployeeAttendancePage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [confirmEarlyOut, setConfirmEarlyOut] = useState(null);
  const [corrModalOpen, setCorrModalOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [corrForm, setCorrForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    correctionType: 'Missed Clock-Out',
    requestedCheckIn: '',
    requestedCheckOut: '',
    reason: ''
  });
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Casual',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: ''
  });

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
  }, [load]);

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const today = data?.today;
  const shift = data?.shiftConfig || {};
  const requiredHours = Number(shift.requiredWorkingHours || 8);
  const requiredMinutes = requiredHours * 60;

  let elapsedMinutes = 0;
  if (today?.checkIn && today?.checkOut) {
    elapsedMinutes = Math.round(Number(today.workingHours || 0) * 60);
  } else if (today?.checkIn) {
    elapsedMinutes = Math.max(0, Math.floor((nowTick - new Date(today.checkIn).getTime()) / 60000));
  }
  const remainingMinutes = Math.max(0, requiredMinutes - elapsedMinutes);

  const handleClockInConfirm = async (payload) => {
    setBusy(true);
    try {
      const res = await api.checkInAttendance(payload);
      toast.success(res.message || 'Clocked in successfully!');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleClockOutClick = async () => {
    setBusy(true);
    try {
      const res = await api.checkOutAttendance({ confirmIncomplete: false });
      if (res?.requiresConfirmation) {
        setConfirmEarlyOut(res);
      } else {
        toast.success(res.message || 'Clocked out successfully!');
        await load();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Clock-out failed');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmEarlyClockOut = async () => {
    setBusy(true);
    try {
      const res = await api.checkOutAttendance({ confirmIncomplete: true });
      setConfirmEarlyOut(null);
      toast.success(res.message || 'Clocked out successfully!');
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Clock-out failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitCorrection = async (e) => {
    e.preventDefault();
    try {
      await api.createAttendanceCorrection(corrForm);
      toast.success('Correction request submitted for manager approval.');
      setCorrModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit correction.');
    }
  };

  const handleSubmitLeave = async (e) => {
    e.preventDefault();
    try {
      await api.createLeave(leaveForm);
      toast.success('Leave request submitted.');
      setLeaveModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit leave request.');
    }
  };

  const sum = data?.summary || {};
  const todayStr = data?.todayDateIST || new Date().toISOString().slice(0, 10);
  const monthPrefix = todayStr.slice(0, 7);
  const [yr, mo] = monthPrefix.split('-').map(Number);
  const daysInMonth = yr && mo ? new Date(yr, mo, 0).getDate() : 30;
  const historyMap = new Map((data?.history || []).map((r) => [r.date, r]));
  const holidayMap = new Map((data?.holidays || []).map((h) => [h.date, h]));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">My Attendance</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Shift: {shift.startTime || '09:30'} - {shift.endTime || '18:30'} · Required: {formatHMFromMinutes(requiredMinutes)} hrs
            {data?.todayHoliday ? ` · Holiday: ${data.todayHoliday.name}` : data?.isSunday ? ' · Sunday Weekly Off' : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLeaveModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            Request Leave
          </button>
          <button
            type="button"
            onClick={() => setCorrModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            Request Correction
          </button>
        </div>
      </div>

      {/* Today's Status & Clock-In / Clock-Out Summary */}
      <div className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {today?.checkInPhotoUrl && (
              <img
                src={apiAssetUrl(today.checkInPhotoUrl)}
                alt="Clock-in verification"
                className="w-16 h-16 rounded-2xl object-cover border border-[#E5EAF2] dark:border-white/10 shrink-0"
              />
            )}
            <div className="space-y-1">
              <div className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
                Today ({todayStr}) · {new Date(nowTick).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-2xl">
                  {today?.status || (data?.todayHoliday ? 'Holiday' : data?.isSunday ? 'Weekly Off' : 'Not Clocked In')}
                </span>
                {today?.status && <StatusBadge status={today.status} />}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy || Boolean(today?.checkIn)}
              onClick={() => setCameraModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <LogIn className="w-4 h-4" /> Clock In
            </button>
            <button
              type="button"
              disabled={busy || !today?.checkIn || Boolean(today?.checkOut)}
              onClick={handleClockOutClick}
              className="px-5 py-2.5 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <LogOut className="w-4 h-4" /> Clock Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-[#E5EAF2] dark:border-white/[0.08] text-xs">
          <div>
            <div className="text-[#64748B] dark:text-[#A1A4B3]">Clock In</div>
            <div className="font-bold text-sm mt-0.5">
              {today?.checkIn ? new Date(today.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
            </div>
          </div>
          <div>
            <div className="text-[#64748B] dark:text-[#A1A4B3]">Clock Out</div>
            <div className="font-bold text-sm mt-0.5">
              {today?.checkOut ? new Date(today.checkOut).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
            </div>
          </div>
          <div>
            <div className="text-[#64748B] dark:text-[#A1A4B3]">Working Hours</div>
            <div className="font-bold text-sm text-emerald-600 mt-0.5">{formatHMFromMinutes(elapsedMinutes)}</div>
          </div>
          <div>
            <div className="text-[#64748B] dark:text-[#A1A4B3]">Required Hours</div>
            <div className="font-bold text-sm mt-0.5">{formatHMFromMinutes(requiredMinutes)}</div>
          </div>
          <div>
            <div className="text-[#64748B] dark:text-[#A1A4B3]">Remaining</div>
            <div className="font-bold text-sm text-amber-600 mt-0.5">{formatHMFromMinutes(remainingMinutes)}</div>
          </div>
        </div>
      </div>

      {/* Monthly Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Present Days</div><div className="font-bold text-xl text-emerald-600 mt-1">{sum.presentDays || 0}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Late / Half Days</div><div className="font-bold text-xl text-amber-500 mt-1">{(sum.lateDays || 0) + (sum.halfDays || 0)}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Leave Days</div><div className="font-bold text-xl text-blue-600 mt-1">{sum.leaveDays || 0}</div></div>
        <div className={`${cardCls} p-4`}><div className="text-xs text-[#64748B]">Total Hours</div><div className="font-bold text-xl text-[#9E1B42] dark:text-[#E15B64] mt-1">{sum.totalHours || 0} hrs</div></div>
      </div>

      {/* Monthly Attendance Calendar */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-base">Monthly Calendar ({monthPrefix})</h2>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="font-bold text-[#64748B] py-1">{d}</div>
          ))}
          {Array.from({ length: new Date(`${monthPrefix}-01T00:00:00Z`).getUTCDay() }).map((_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = String(idx + 1).padStart(2, '0');
            const dk = `${monthPrefix}-${day}`;
            const rec = historyMap.get(dk);
            const hol = holidayMap.get(dk);
            const isSun = new Date(`${dk}T00:00:00Z`).getUTCDay() === 0;
            const statusLabel = rec?.status || (hol ? 'Holiday' : isSun ? 'Weekly Off' : '');
            return (
              <div
                key={dk}
                title={hol ? hol.name : statusLabel || dk}
                className={`p-2 rounded-xl border text-center ${
                  dk === todayStr
                    ? 'border-[#9E1B42] bg-[#9E1B42]/10'
                    : 'border-[#E5EAF2] dark:border-white/[0.06] bg-[#F4F7FC]/60 dark:bg-white/[0.02]'
                }`}
              >
                <div className="font-bold">{idx + 1}</div>
                {statusLabel && (
                  <div className="text-[9px] truncate mt-0.5 font-semibold text-[#64748B] dark:text-[#A1A4B3]">
                    {hol ? hol.name : statusLabel}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Attendance Log */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-base">Monthly Attendance Log</h2>
        {loading ? (
          <p className="text-xs text-[#64748B]">Loading logs...</p>
        ) : (
          <div className="space-y-2">
            {(data?.history || []).map((rec) => (
              <div key={rec.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold">{rec.date}</span>
                  <span className="text-[#64748B] ms-2">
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

      {/* Camera Clock-In Modal */}
      <AttendanceCameraModal
        isOpen={cameraModalOpen}
        mode="in"
        onClose={() => setCameraModalOpen(false)}
        onConfirmed={handleClockInConfirm}
      />

      {/* Incomplete Hours Clock-Out Warning Dialog */}
      <AdminModal
        isOpen={Boolean(confirmEarlyOut)}
        onClose={() => setConfirmEarlyOut(null)}
        title="Incomplete Working Hours Warning"
        subtitle="Confirm clock-out before completing required shift hours"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{confirmEarlyOut?.message}</span>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmEarlyOut(null)} className="px-4 py-2 rounded-xl border font-semibold">
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleConfirmEarlyClockOut}
              className="px-4 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white font-semibold"
            >
              {busy ? 'Clocking Out...' : 'Continue Clock Out'}
            </button>
          </div>
        </div>
      </AdminModal>

      {/* Request Correction Modal */}
      <AdminModal isOpen={corrModalOpen} onClose={() => setCorrModalOpen(false)} title="Request Attendance Correction" maxWidth="max-w-md">
        <form onSubmit={handleSubmitCorrection} className="space-y-3 text-xs">
          <div><label className={labelCls}>Date *</label><input type="date" required className={inputCls} value={corrForm.date} onChange={(e) => setCorrForm({ ...corrForm, date: e.target.value })} /></div>
          <div>
            <label className={labelCls}>Correction Type *</label>
            <CustomSelect searchable={false} value={corrForm.correctionType} onChange={(val) => setCorrForm({ ...corrForm, correctionType: val })} options={['Missed Clock-In', 'Missed Clock-Out', 'Incorrect Time', 'Incorrect Status']} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className={labelCls}>Requested Clock-In</label><input type="datetime-local" className={inputCls} value={corrForm.requestedCheckIn} onChange={(e) => setCorrForm({ ...corrForm, requestedCheckIn: e.target.value })} /></div>
            <div><label className={labelCls}>Requested Clock-Out</label><input type="datetime-local" className={inputCls} value={corrForm.requestedCheckOut} onChange={(e) => setCorrForm({ ...corrForm, requestedCheckOut: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Reason *</label><textarea rows={2} required className={inputCls} value={corrForm.reason} onChange={(e) => setCorrForm({ ...corrForm, reason: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCorrModalOpen(false)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">Submit Request</button>
          </div>
        </form>
      </AdminModal>

      {/* Request Leave Modal */}
      <AdminModal isOpen={leaveModalOpen} onClose={() => setLeaveModalOpen(false)} title="Request Leave" maxWidth="max-w-md">
        <form onSubmit={handleSubmitLeave} className="space-y-3 text-xs">
          <div>
            <label className={labelCls}>Leave Type *</label>
            <CustomSelect searchable={false} value={leaveForm.leaveType} onChange={(val) => setLeaveForm({ ...leaveForm, leaveType: val })} options={['Casual', 'Sick', 'Earned', 'Unpaid', 'Compensatory']} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className={labelCls}>Start Date *</label><input type="date" required className={inputCls} value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} /></div>
            <div><label className={labelCls}>End Date *</label><input type="date" required className={inputCls} value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} /></div>
          </div>
          <div><label className={labelCls}>Reason *</label><textarea rows={2} required className={inputCls} value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setLeaveModalOpen(false)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">Submit Leave</button>
          </div>
        </form>
      </AdminModal>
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
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#E5EAF2] dark:border-white/[0.08] pb-3">
              <div>
                <div className="font-heading font-bold text-lg">{data?.name}</div>
                <div className="text-xs text-[#64748B] dark:text-white/55">{data?.employeeId} · {data?.designation} · Period {cur.payPeriod}</div>
              </div>
              <StatusBadge status={cur.paymentStatus || 'Pending'} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]"><div className="text-[#64748B] dark:text-white/50">Basic Salary</div><div className="font-bold text-base mt-1">{formatCurrency(cur.basicSalary || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]"><div className="text-[#64748B] dark:text-white/50">Allowances</div><div className="font-bold text-base mt-1">{formatCurrency(cur.allowances || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]"><div className="text-[#64748B] dark:text-white/50">Incentives</div><div className="font-bold text-base mt-1">{formatCurrency(cur.incentives || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]"><div className="text-[#64748B] dark:text-white/50">Deductions</div><div className="font-bold text-base text-rose-500 mt-1">- {formatCurrency(cur.deductions || 0)}</div></div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 col-span-2 sm:col-span-1"><div className="text-emerald-700 dark:text-emerald-300 font-semibold">Net Salary</div><div className="font-bold text-lg text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(cur.netSalary || 0)}</div></div>
            </div>
          </div>

          <div className={`${cardCls} p-5 space-y-2.5`}>
            <h2 className="font-heading font-bold text-sm">Monthly Payroll History</h2>
            {(data?.history || []).map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex justify-between items-center text-xs">
                <div><span className="font-bold">{p.payPeriod}</span> <span className="text-[#64748B] dark:text-white/50">· Net {formatCurrency(p.netSalary)}</span></div>
                <StatusBadge status={p.paymentStatus} />
              </div>
            ))}
            {(data?.history || []).length === 0 && <p className="text-xs text-[#64748B] dark:text-white/50">No processed payroll runs yet.</p>}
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
                  <div className="text-xs font-bold text-[#9E1B42] dark:text-[#E15B64]">{s.payslipId}</div>
                  <div className="font-heading font-bold text-lg">{s.payPeriod}</div>
                </div>
                <FileText className="w-5 h-5 text-[#9E1B42] dark:text-[#E15B64]" />
              </div>
              <div className="text-xs text-[#64748B] dark:text-white/55">Net Pay: <strong className="text-emerald-600 dark:text-emerald-400 text-sm">{formatCurrency(s.snapshot?.netSalary)}</strong></div>
              <button
                type="button"
                onClick={() => setSelected(s)}
                className="w-full py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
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
            <div className="border-b border-[#E5EAF2] dark:border-white/[0.08] pb-3 flex justify-between items-center">
              <div>
                <div className="font-heading font-bold text-base">TRUE POWER SOLUTIONS</div>
                <div className="text-[#64748B] dark:text-white/55">Pay Period: {selected.payPeriod}</div>
              </div>
              <button type="button" onClick={() => window.print()} className="no-print px-3.5 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white font-semibold inline-flex items-center gap-1.5 transition-colors">
                <Printer className="w-3.5 h-3.5" /> Save / Print PDF
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>Name: <strong>{selected.employeeName}</strong></div>
              <div>Emp ID: <strong>{selected.employeeId}</strong></div>
              <div>Designation: <strong>{selected.designation}</strong></div>
              <div>Department: <strong>{selected.department}</strong></div>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] space-y-1.5">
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
  const [modifications, setModifications] = useState([]);
  const [categories, setCategories] = useState(['Fuel', 'Travel', 'Food', 'Accommodation', 'Equipment', 'Spare Parts', 'Pump Service Expenses', 'Miscellaneous']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [petrolRate, setPetrolRate] = useState(5);
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [viewExpense, setViewExpense] = useState(null);
  const [modTarget, setModTarget] = useState(null);
  const [modReceipt, setModReceipt] = useState(null);
  const [modSaving, setModSaving] = useState(false);
  const [modForm, setModForm] = useState({
    category: '',
    expenseDate: '',
    amount: '',
    description: '',
    paymentMethod: '',
    notes: '',
    modificationReason: ''
  });
  const [respondTarget, setRespondTarget] = useState(null);
  const [respondNotes, setRespondNotes] = useState('');
  const [respondReceipt, setRespondReceipt] = useState(null);
  const [respondSaving, setRespondSaving] = useState(false);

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
      const [list, modList, cats, expSettings] = await Promise.all([
        api.getExpenses(),
        api.getExpenseModifications({ mine: 'true' }).catch(() => []),
        api.getExpenseCategories().catch(() => []),
        api.getExpenseSettings().catch(() => null)
      ]);
      setExpenses(list || []);
      setModifications(modList || []);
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
  }, [load]);

  const resetForm = () => {
    setEditingDraftId(null);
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
  };

  const submitClaim = async (statusToSave = 'Pending Approval') => {
    if (saving) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('approvalStatus', statusToSave);
      fd.append('totalAmount', String(Number(form.amount || 0) + Number(form.gstAmount || 0)));
      if (receipt) fd.append('receipt', receipt);

      if (editingDraftId) {
        await api.updateExpense(editingDraftId, fd);
        toast.success(statusToSave === 'Draft' ? 'Draft expense updated!' : 'Draft submitted for approval!');
      } else {
        await api.submitExpense(fd);
        toast.success(statusToSave === 'Draft' ? 'Expense saved as draft!' : 'Expense claim submitted for approval!');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save expense');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitClaim('Pending Approval');
  };

  const startEditDraft = (ex) => {
    setEditingDraftId(ex.id || ex._id);
    setForm({
      title: ex.title || '',
      expenseType: ex.expenseType || 'Other',
      kilometresTravelled: ex.kilometresTravelled ? String(ex.kilometresTravelled) : '',
      category: ex.category || categories[0] || 'Travel',
      amount: String(ex.amount ?? ''),
      gstAmount: String(ex.gstAmount ?? 0),
      expenseDate: ex.expenseDate ? new Date(ex.expenseDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      paymentMethod: ex.paymentMethod || 'Cash',
      vendorPayee: ex.vendorPayee || '',
      referenceNumber: ex.referenceNumber || '',
      description: ex.description || '',
      notes: ex.notes || ''
    });
    setReceipt(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModificationModal = (ex) => {
    setModTarget(ex);
    setModReceipt(null);
    setModForm({
      category: ex.category || 'Travel',
      expenseDate: ex.expenseDate ? new Date(ex.expenseDate).toISOString().slice(0, 10) : '',
      amount: String(ex.amount ?? ''),
      description: ex.description || '',
      paymentMethod: ex.paymentMethod || 'Cash',
      notes: ex.notes || '',
      modificationReason: ''
    });
  };

  const handleSubmitModification = async (e) => {
    e.preventDefault();
    if (!modTarget || modSaving) return;
    if (!modForm.modificationReason.trim()) {
      toast.error('Please enter a reason for modification.');
      return;
    }
    setModSaving(true);
    try {
      const fd = new FormData();
      fd.append('expenseId', modTarget.id || modTarget._id);
      fd.append('category', modForm.category);
      fd.append('expenseDate', modForm.expenseDate);
      fd.append('amount', modForm.amount);
      fd.append('description', modForm.description);
      fd.append('paymentMethod', modForm.paymentMethod);
      fd.append('notes', modForm.notes);
      fd.append('modificationReason', modForm.modificationReason.trim());
      if (modReceipt) fd.append('receipt', modReceipt);

      const res = await api.createExpenseModification(fd);
      toast.success(res?.message || 'Modification request submitted for review.');
      setModTarget(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to submit modification request');
    } finally {
      setModSaving(false);
    }
  };

  const handleRespondSubmit = async (e) => {
    e.preventDefault();
    if (!respondTarget || respondSaving) return;
    setRespondSaving(true);
    try {
      const fd = new FormData();
      fd.append('employeeNotes', respondNotes);
      if (respondReceipt) fd.append('receipt', respondReceipt);
      await api.respondExpenseModification(respondTarget.id || respondTarget._id, fd);
      toast.success('Additional information submitted for review.');
      setRespondTarget(null);
      setRespondNotes('');
      setRespondReceipt(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit response');
    } finally {
      setRespondSaving(false);
    }
  };

  const handleCancelMod = async (id) => {
    try {
      await api.cancelExpenseModification(id);
      toast.success('Modification request cancelled.');
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to cancel request');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">My Expenses</h1>
        <p className="text-xs text-[#64748B] dark:text-white/55">
          Submit expense claims, edit drafts, or raise amendment requests for submitted/approved expenses.
        </p>
      </div>

      <form onSubmit={handleSubmit} className={`${cardCls} p-5 space-y-3.5`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading font-bold text-sm">
            {editingDraftId ? 'Edit Draft Expense Claim' : 'Submit New Expense Claim'}
          </h2>
          {editingDraftId && (
            <button type="button" onClick={resetForm} className="text-xs text-rose-500 font-semibold hover:underline">
              Cancel Draft Edit
            </button>
          )}
        </div>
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
            <div className="px-3 py-2 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] text-xs font-bold flex justify-between">
              <span>Total:</span>
              <span className="text-[#9E1B42] dark:text-[#E15B64]">{formatCurrency(Number(form.amount || 0) + Number(form.gstAmount || 0))}</span>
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
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#E5EAF2] dark:border-white/[0.12] text-xs cursor-pointer hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors">
              <Upload className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
              <span className="truncate">{receipt ? receipt.name : 'Attach bill or receipt (max 5MB)'}</span>
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setReceipt(e.target.files?.[0] || null)} />
            </label>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => submitClaim('Draft')}
            className="px-4 py-2.5 rounded-xl border border-[#E5EAF2] dark:border-white/[0.12] text-xs font-semibold hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
          >
            Save as Draft
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold transition-colors">
            {saving ? 'Submitting...' : editingDraftId ? 'Submit Draft Claim' : 'Submit Claim'}
          </button>
        </div>
      </form>

      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">My Claim History</h2>
        {loading ? (
          <p className="text-xs text-[#64748B] dark:text-white/55">Loading claims...</p>
        ) : (
          <div className="space-y-2.5">
            {expenses.map((ex) => {
              const isDraft = ex.approvalStatus === 'Draft';
              return (
                <div key={ex.id || ex._id} className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#9E1B42] dark:text-[#E15B64]">{ex.expenseId} · {ex.title || ex.category} — {formatCurrency(ex.totalAmount || ex.amount)}</div>
                    <div className="text-[#64748B] dark:text-white/55">{ex.category} · {formatDate(ex.expenseDate)} · {ex.paymentMethod} · {ex.description}</div>
                    {ex.rejectionReason && <div className="text-rose-500 text-[11px] font-semibold">Reason: {ex.rejectionReason}</div>}
                    {ex.receiptUrl && (
                      <a href={apiAssetUrl(ex.receiptUrl)} target="_blank" rel="noreferrer" className="text-[#9E1B42] dark:text-[#E15B64] underline font-semibold text-[11px]">
                        View Receipt
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <StatusBadge status={ex.approvalStatus} />
                    <button
                      type="button"
                      onClick={() => setViewExpense(ex)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF2] dark:border-white/[0.1] text-[11px] font-semibold hover:bg-white dark:hover:bg-white/[0.08]"
                    >
                      View
                    </button>
                    {isDraft ? (
                      <button
                        type="button"
                        onClick={() => startEditDraft(ex)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#9E1B42] text-white text-[11px] font-semibold hover:bg-[#B11E4D]"
                      >
                        Edit Draft
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModificationModal(ex)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#9E1B42]/10 text-[#9E1B42] dark:bg-[#E15B64]/15 dark:text-[#F28C97] text-[11px] font-semibold hover:bg-[#9E1B42]/20"
                      >
                        Request Modification
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {expenses.length === 0 && <p className="text-xs text-[#64748B]">No expense claims submitted yet.</p>}
          </div>
        )}
      </div>

      {/* Modification History */}
      <div className={`${cardCls} p-5 space-y-3`}>
        <h2 className="font-heading font-bold text-sm">Expense Modification Request History</h2>
        {modifications.length === 0 ? (
          <p className="text-xs text-[#64748B] dark:text-white/50 py-3">No modification requests raised yet.</p>
        ) : (
          <div className="space-y-2.5">
            {modifications.map((m) => (
              <div key={m.id || m._id} className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06] flex flex-wrap items-start justify-between gap-3 text-xs">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#9E1B42] dark:text-[#E15B64]">{m.requestId}</span>
                    <span className="text-[#64748B] dark:text-white/55">for {m.expenseId}</span>
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="text-[#0E1E2E] dark:text-white/90"><strong>Reason:</strong> {m.modificationReason}</div>
                  <div className="text-[11px] text-[#64748B] dark:text-white/55">
                    Requested: {Object.entries(m.requestedChanges || {}).map(([k, v]) => `${k}: ${k === 'expenseDate' ? formatDate(v) : v}`).join(' · ')}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-white/50">
                    Submitted: {formatDate(m.createdAt)} {m.reviewedByName ? `· Reviewed by ${m.reviewedByName}` : ''}
                  </div>
                  {m.adminRemarks && (
                    <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                      Reviewer Remarks: {m.adminRemarks}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {m.status === 'Additional Information Required' && (
                    <button
                      type="button"
                      onClick={() => {
                        setRespondTarget(m);
                        setRespondNotes('');
                        setRespondReceipt(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#9E1B42] text-white text-[11px] font-semibold"
                    >
                      Provide Info
                    </button>
                  )}
                  {['Pending Review', 'Additional Information Required'].includes(m.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelMod(m.id || m._id)}
                      className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Expense Modal */}
      <AdminModal isOpen={Boolean(viewExpense)} onClose={() => setViewExpense(null)} title={`Expense ${viewExpense?.expenseId || ''}`}>
        {viewExpense && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#F4F7FC] dark:bg-white/[0.04]">
              <div><span className="text-[#64748B] block">Category</span><strong>{viewExpense.category}</strong></div>
              <div><span className="text-[#64748B] block">Date</span><strong>{formatDate(viewExpense.expenseDate)}</strong></div>
              <div><span className="text-[#64748B] block">Amount</span><strong>{formatCurrency(viewExpense.amount)}</strong></div>
              <div><span className="text-[#64748B] block">Total (incl. GST)</span><strong>{formatCurrency(viewExpense.totalAmount || viewExpense.amount)}</strong></div>
              <div><span className="text-[#64748B] block">Payment Method</span><strong>{viewExpense.paymentMethod}</strong></div>
              <div><span className="text-[#64748B] block">Status</span><StatusBadge status={viewExpense.approvalStatus} /></div>
            </div>
            <div><span className="text-[#64748B] block">Description</span><p className="font-medium mt-0.5">{viewExpense.description}</p></div>
            {viewExpense.notes && <div><span className="text-[#64748B] block">Notes</span><p className="mt-0.5">{viewExpense.notes}</p></div>}
            {viewExpense.receiptUrl && (
              <a href={apiAssetUrl(viewExpense.receiptUrl)} target="_blank" rel="noreferrer" className="inline-block text-[#9E1B42] dark:text-[#E15B64] font-semibold underline">
                Open Receipt / Supporting Document
              </a>
            )}
          </div>
        )}
      </AdminModal>

      {/* Request Expense Modification Modal */}
      <AdminModal isOpen={Boolean(modTarget)} onClose={() => setModTarget(null)} title={`Request Modification — ${modTarget?.expenseId || ''}`} maxWidth="max-w-2xl">
        {modTarget && (
          <form onSubmit={handleSubmitModification} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-[#E5EAF2] dark:border-white/[0.08] space-y-2">
              <div className="font-bold text-[11px] uppercase tracking-wider text-[#64748B]">Original Expense Details (Read Only)</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div><span className="text-[#64748B] block">Expense ID</span><strong>{modTarget.expenseId}</strong></div>
                <div><span className="text-[#64748B] block">Category</span><strong>{modTarget.category}</strong></div>
                <div><span className="text-[#64748B] block">Date</span><strong>{formatDate(modTarget.expenseDate)}</strong></div>
                <div><span className="text-[#64748B] block">Original Amount</span><strong>{formatCurrency(modTarget.amount)}</strong></div>
                <div><span className="text-[#64748B] block">Payment Method</span><strong>{modTarget.paymentMethod}</strong></div>
                <div><span className="text-[#64748B] block">Receipt</span>{modTarget.receiptUrl ? <a href={apiAssetUrl(modTarget.receiptUrl)} target="_blank" rel="noreferrer" className="text-[#9E1B42] underline font-semibold">View</a> : 'None'}</div>
              </div>
              <div><span className="text-[#64748B]">Description:</span> <strong>{modTarget.description}</strong></div>
              {modTarget.notes && <div><span className="text-[#64748B]">Notes:</span> {modTarget.notes}</div>}
            </div>

            <div className="space-y-3">
              <div className="font-bold text-[11px] uppercase tracking-wider text-[#9E1B42] dark:text-[#E15B64]">Requested Changes</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Updated Category</label>
                  <CustomSelect searchable={false} value={modForm.category} onChange={(val) => setModForm({ ...modForm, category: val })} options={categories} />
                </div>
                <div>
                  <label className={labelCls}>Updated Expense Date</label>
                  <input type="date" className={inputCls} value={modForm.expenseDate} onChange={(e) => setModForm({ ...modForm, expenseDate: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Updated Amount (₹)</label>
                  <input type="number" step="0.01" min="0" className={inputCls} value={modForm.amount} onChange={(e) => setModForm({ ...modForm, amount: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Updated Payment Method</label>
                  <CustomSelect searchable={false} value={modForm.paymentMethod} onChange={(val) => setModForm({ ...modForm, paymentMethod: val })} options={['Cash', 'UPI', 'Personal Card', 'Bank Transfer', 'Corporate Card', 'Other']} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Updated Description</label>
                <input className={inputCls} value={modForm.description} onChange={(e) => setModForm({ ...modForm, description: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Updated Notes</label>
                <input className={inputCls} value={modForm.notes} onChange={(e) => setModForm({ ...modForm, notes: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Replacement Receipt / Supporting Document</label>
                <input type="file" accept="image/*,application/pdf" className="text-xs" onChange={(e) => setModReceipt(e.target.files?.[0] || null)} />
              </div>
              <div>
                <label className={labelCls}>Reason for Modification *</label>
                <textarea required rows={3} className={inputCls} placeholder="e.g., Incorrect amount entered / Wrong category selected / Replacement receipt..." value={modForm.modificationReason} onChange={(e) => setModForm({ ...modForm, modificationReason: e.target.value })} />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModTarget(null)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
              <button type="submit" disabled={modSaving} className="px-5 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white font-semibold">
                {modSaving ? 'Submitting...' : 'Submit Modification Request'}
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Respond to Additional Information Request Modal */}
      <AdminModal isOpen={Boolean(respondTarget)} onClose={() => setRespondTarget(null)} title={`Respond — ${respondTarget?.requestId || ''}`}>
        {respondTarget && (
          <form onSubmit={handleRespondSubmit} className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200">
              <strong>Admin Remarks:</strong> {respondTarget.adminRemarks}
            </div>
            <div>
              <label className={labelCls}>Additional Notes *</label>
              <textarea required rows={3} className={inputCls} value={respondNotes} onChange={(e) => setRespondNotes(e.target.value)} placeholder="Provide clarification requested by Admin/Accountant..." />
            </div>
            <div>
              <label className={labelCls}>Supporting Attachment (Optional)</label>
              <input type="file" accept="image/*,application/pdf" className="text-xs" onChange={(e) => setRespondReceipt(e.target.files?.[0] || null)} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRespondTarget(null)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
              <button type="submit" disabled={respondSaving} className="px-5 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">
                {respondSaving ? 'Sending...' : 'Submit Response'}
              </button>
            </div>
          </form>
        )}
      </AdminModal>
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
  const [filter, setFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(null);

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
    setList((prev) => prev.map((x) => ({ ...x, isRead: true })));
    toast.success('All notifications marked as read');
  };

  const toggleRead = async (e, n) => {
    e.stopPropagation();
    const id = n.id || n._id;
    const nextRead = !n.isRead;
    setList((prev) => prev.map((x) => ((x.id || x._id) === id ? { ...x, isRead: nextRead } : x)));
    try {
      if (nextRead) await api.markNotificationRead(id);
      else await api.markNotificationUnread(id);
    } catch {
      load();
    }
  };

  const clearOne = async (e, n) => {
    e.stopPropagation();
    const id = n.id || n._id;
    setList((prev) => prev.filter((x) => (x.id || x._id) !== id));
    try {
      await api.clearNotification(id);
    } catch {
      load();
    }
  };

  const confirmBulkClear = async () => {
    if (confirmClear === 'read') {
      await api.clearReadNotifications();
      setList((prev) => prev.filter((x) => !x.isRead));
      toast.success('Read notifications cleared');
    } else if (confirmClear === 'all') {
      await api.clearAllNotifications();
      setList([]);
      toast.success('All notifications cleared');
    }
    setConfirmClear(null);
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

  const filtered = list.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">Notifications &amp; Push Alerts</h1>
          <p className="text-xs text-[#64748B] dark:text-white/55">Follow-up reminders, service assignments, AMC expiries, and expense alerts.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isPushSupported() && (
            <button type="button" onClick={handleEnablePush} className="px-3.5 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold transition-colors">
              Enable Device Push
            </button>
          )}
          <button type="button" onClick={markAll} className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] text-xs font-semibold hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors">
            Mark All Read
          </button>
          <button type="button" onClick={() => setConfirmClear('read')} className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.1] text-xs font-semibold hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors">
            Clear Read
          </button>
          <button type="button" onClick={() => setConfirmClear('all')} className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
            Clear All
          </button>
        </div>
      </div>

      {confirmClear && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-rose-800 dark:text-rose-200">
            {confirmClear === 'all'
              ? 'Are you sure you want to clear all notifications? Original business records remain untouched.'
              : 'Clear all read notifications?'}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setConfirmClear(null)} className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-500/40 font-semibold">Cancel</button>
            <button type="button" onClick={confirmBulkClear} className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold">Confirm</button>
          </div>
        </div>
      )}

      {prefs && (
        <div className={`${cardCls} p-4 flex flex-wrap items-center gap-4 text-xs`}>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyFollowUps)} onChange={(e) => savePref({ notifyFollowUps: e.target.checked })} className="rounded accent-[#9E1B42]" />
            <span>Follow-up Reminders</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyServiceAssignments)} onChange={(e) => savePref({ notifyServiceAssignments: e.target.checked })} className="rounded accent-[#9E1B42]" />
            <span>Service Assignments</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={Boolean(prefs.notifyExpenseUpdates)} onChange={(e) => savePref({ notifyExpenseUpdates: e.target.checked })} className="rounded accent-[#9E1B42]" />
            <span>Expense Updates</span>
          </label>
        </div>
      )}

      <div className="inline-flex p-1 rounded-xl bg-[#EEF2F7] dark:bg-white/[0.06] text-xs">
        {[
          { key: 'all', label: `All (${list.length})` },
          { key: 'unread', label: `Unread (${list.filter((n) => !n.isRead).length})` },
          { key: 'read', label: `Read (${list.filter((n) => n.isRead).length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === tab.key
                ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white shadow-sm'
                : 'text-[#526277] dark:text-white/65 hover:text-[#0E1E2E] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {loading ? (
          <p className="text-xs text-[#64748B] dark:text-white/55">Loading notifications...</p>
        ) : filtered.length === 0 ? (
          <div className={`${cardCls} p-8 text-center text-xs text-[#64748B] dark:text-white/55`}>No notifications right now.</div>
        ) : (
          filtered.map((n) => {
            const cat = getNotificationCategory(n);
            return (
              <div
                key={n.id || n._id}
                role="button"
                tabIndex={0}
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
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleNotificationNavigation(n, {
                      pathname: '/employee/notifications',
                      navigate,
                      hasAnyPermission,
                      toast,
                      onMarkedRead: (id) =>
                        setList((prev) => prev.map((x) => ((x.id || x._id) === id ? { ...x, isRead: true } : x)))
                    });
                  }
                }}
                className={`w-full text-left ${cardCls} p-4 flex items-start justify-between gap-3 cursor-pointer hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40 transition-colors ${!n.isRead ? 'border-[#9E1B42]/40 dark:border-[#E15B64]/40' : 'opacity-80'}`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#9E1B42] dark:bg-[#E15B64] shrink-0" />}
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#9E1B42]/10 text-[#9E1B42] dark:bg-[#E15B64]/15 dark:text-[#F28C97]">
                      {cat.label}
                    </span>
                    <span className="text-[11px] text-[#64748B] dark:text-white/50">{formatDate(n.createdAt)}</span>
                  </div>
                  <div className="font-bold text-xs">{n.title}</div>
                  <div className="text-xs text-[#64748B] dark:text-white/65">{n.message}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => toggleRead(e, n)}
                    title={n.isRead ? 'Mark as unread' : 'Mark as read'}
                    className="p-1.5 rounded-lg text-[#526277] dark:text-white/60 hover:text-[#9E1B42] dark:hover:text-[#E15B64] hover:bg-[#F4F7FC] dark:hover:bg-white/[0.08]"
                  >
                    {n.isRead ? <Mail className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => clearOne(e, n)}
                    title="Clear notification"
                    className="p-1.5 rounded-lg text-[#526277] dark:text-white/60 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[#F4F7FC] dark:hover:bg-white/[0.08]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.04] border border-transparent dark:border-white/[0.06]">
          <div><span className="text-[#64748B] dark:text-white/50 block">Employee ID</span><strong>{user?.employeeId || '—'}</strong></div>
          <div><span className="text-[#64748B] dark:text-white/50 block">Access Role</span><strong className="text-[#9E1B42] dark:text-[#E15B64]">{user?.role}</strong></div>
          <div><span className="text-[#64748B] dark:text-white/50 block">Designation</span><strong>{user?.designation}</strong></div>
          <div><span className="text-[#64748B] dark:text-white/50 block">Department</span><strong>{user?.department}</strong></div>
        </div>
        <div><label className={labelCls}>Full Name</label><input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className={labelCls}>Email (read-only)</label><input disabled className={inputCls} value={user?.email || ''} /></div>
        <div><label className={labelCls}>Phone Number</label><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors">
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
        <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          <span>{saving ? 'Updating Password...' : 'Save New Password'}</span>
        </button>
      </form>
    </div>
  );
}
