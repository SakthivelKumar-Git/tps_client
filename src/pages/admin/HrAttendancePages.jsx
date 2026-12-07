import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CalendarOff,
  AlertTriangle,
  Activity,
  Plus,
  RefreshCw,
  Check,
  X,
  Save,
  Printer
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { api, apiAssetUrl } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import CustomSelect from '../../components/admin/CustomSelect';
import { AdminModal } from '../../components/admin/AdminModal';
import { useToast } from '../../components/admin/FeedbackModals';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const ATTENDANCE_STATUSES = [
  'Present',
  'Checked In',
  'Late',
  'Half Day',
  'Absent',
  'On Leave',
  'Holiday',
  'Work on Holiday',
  'Weekly Off',
  'Incomplete'
];

// ==================== /admin/hr/attendance ====================
export function HrAttendanceDashboardPage() {
  const toast = useToast();
  const { isDark } = useTheme();
  const [dash, setDash] = useState(null);
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [reconciling, setReconciling] = useState(false);

  const [selectedDate, setSelectedDate] = useState(() =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  );
  const [filters, setFilters] = useState({ status: 'All', department: 'All' });
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [search, setSearch] = useState('');

  const loadAll = useCallback(
    async (pageOverride) => {
      setLoading(true);
      try {
        const [d, list] = await Promise.all([
          api.getAttendanceDashboard({ date: selectedDate }),
          api.getAttendanceList({
            page: pageOverride ?? pagination.page,
            limit: pagination.limit,
            status: filters.status,
            department: filters.department,
            startDate: dateRange.startDate || undefined,
            endDate: dateRange.endDate || undefined,
            search: search || undefined
          })
        ]);
        setDash(d);
        setRecords(list?.data || []);
        if (list?.pagination) setPagination(list.pagination);
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to load HR attendance data');
      } finally {
        setLoading(false);
      }
    },
    [selectedDate, pagination.page, pagination.limit, filters, dateRange, search, toast]
  );

  useEffect(() => {
    loadAll(1);
  }, [selectedDate, filters, dateRange, search, pagination.limit]);

  const handleReconcile = async () => {
    setReconciling(true);
    try {
      const res = await api.reconcileAttendance(selectedDate);
      toast.success(
        `Reconciled ${selectedDate}: ${res?.data?.absentCreated || 0} Absent, ${res?.data?.incompleteFlagged || 0} Incomplete.`
      );
      loadAll();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Reconciliation failed');
    } finally {
      setReconciling(false);
    }
  };

  const kpis = dash?.kpis || {};
  const kpiCards = [
    { label: 'Total Employees', value: kpis.totalEmployees ?? 0, icon: Users, color: 'text-[#9E1B42] dark:text-[#E15B64]' },
    { label: 'Present Today', value: kpis.presentToday ?? 0, icon: UserCheck, color: 'text-emerald-600' },
    { label: 'Absent Today', value: kpis.absentToday ?? 0, icon: UserX, color: 'text-red-600' },
    { label: 'Late Arrivals', value: kpis.lateArrivals ?? 0, icon: Clock, color: 'text-amber-500' },
    { label: 'On Leave', value: kpis.onLeave ?? 0, icon: CalendarOff, color: 'text-blue-600' },
    { label: 'Weekly Off / Holiday', value: kpis.weeklyOff ?? 0, icon: CalendarOff, color: 'text-slate-500' },
    { label: 'Incomplete', value: kpis.incompleteAttendance ?? 0, icon: AlertTriangle, color: 'text-orange-500' },
    { label: 'Working Now', value: kpis.employeesWorking ?? 0, icon: Activity, color: 'text-emerald-500' }
  ];

  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : '#E5EAF2';
  const axisColor = isDark ? '#A1A4B3' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#16161F' : '#FFFFFF',
    borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5EAF2',
    borderRadius: '12px',
    fontSize: '12px'
  };

  const columns = [
    {
      key: 'employeeName',
      label: 'Employee',
      mandatory: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          {r.checkInPhotoUrl ? (
            <img
              src={apiAssetUrl(r.checkInPhotoUrl)}
              alt={r.employeeName}
              className="w-8 h-8 rounded-lg object-cover border border-[#E5EAF2] dark:border-white/10 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#9E1B42]/10 text-[#9E1B42] dark:text-[#E15B64] font-bold text-xs flex items-center justify-center shrink-0">
              {(r.employeeName || 'E').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="font-semibold">{r.employeeName}</div>
            <div className="text-[10px] text-[#64748B]">{r.employeeId} · {r.employee?.department || ''}</div>
          </div>
        </div>
      )
    },
    { key: 'date', label: 'Date', mandatory: true },
    {
      key: 'checkIn',
      label: 'Clock In',
      render: (r) => (r.checkIn ? new Date(r.checkIn).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—')
    },
    {
      key: 'checkOut',
      label: 'Clock Out',
      render: (r) => (r.checkOut ? new Date(r.checkOut).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—')
    },
    {
      key: 'workingHours',
      label: 'Hours',
      render: (r) => (
        <span className="font-semibold">
          {r.workingHours || 0}h {r.overtimeHours > 0 ? <span className="text-emerald-600">(+{r.overtimeHours}h OT)</span> : null}
        </span>
      )
    },
    { key: 'shiftName', label: 'Shift', render: (r) => r.shiftName || 'Standard' },
    { key: 'status', label: 'Status', mandatory: true, render: (r) => <StatusBadge status={r.status} /> }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">HR Attendance Dashboard</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Live clock-ins, camera verification, working hours, and daily attendance reconciliation (IST).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className={`${inputCls} !w-auto !py-2`}
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button
            type="button"
            disabled={reconciling}
            onClick={handleReconcile}
            className="px-4 py-2 rounded-xl bg-[#9E1B42] hover:bg-[#B11E4D] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${reconciling ? 'animate-spin' : ''}`} />
            <span>{reconciling ? 'Reconciling...' : 'Reconcile Day'}</span>
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`${cardCls} p-4 flex items-start justify-between`}>
              <div>
                <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{c.label}</div>
                <div className={`font-heading font-bold text-2xl mt-1 ${c.color}`}>{c.value}</div>
              </div>
              <Icon className={`w-5 h-5 ${c.color}`} />
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${cardCls} p-5`}>
          <h3 className="font-heading font-bold text-sm mb-3">Monthly Attendance Trend</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dash?.dailyTrend || []}>
                <defs>
                  <linearGradient id="attPresentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9E1B42" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#9E1B42" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="date" stroke={axisColor} fontSize={10} tickFormatter={(v) => v.slice(5)} />
                <YAxis stroke={axisColor} fontSize={10} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="present" name="Present" stroke="#9E1B42" fill="url(#attPresentGrad)" />
                <Area type="monotone" dataKey="late" name="Late" stroke="#E8825B" fill="transparent" />
                <Area type="monotone" dataKey="absent" name="Absent" stroke="#EF4444" fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${cardCls} p-5`}>
          <h3 className="font-heading font-bold text-sm mb-3">Department-wise Attendance ({selectedDate})</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dash?.departmentBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="department" stroke={axisColor} fontSize={10} />
                <YAxis stroke={axisColor} fontSize={10} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="present" name="Present" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="late" name="Late" fill="#E8825B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#9E1B42" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <DataTable
        title="Attendance Records"
        tableKey="hr-attendance-records"
        loading={loading}
        data={records}
        columns={columns}
        pagination={pagination}
        onPageChange={(p) => loadAll(p)}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search employee name or ID..."
        filters={[
          { key: 'status', label: 'Status', options: ATTENDANCE_STATUSES },
          {
            key: 'department',
            label: 'Department',
            options: ['Administration', 'Sales', 'Business Development', 'Finance & Accounts', 'IT & Systems', 'Technical Service', 'Operations']
          }
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
        onClearFilters={() => {
          setFilters({ status: 'All', department: 'All' });
          setDateRange({ startDate: '', endDate: '' });
        }}
        showDateRange
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        exportFilename="tps-hr-attendance"
      />
    </div>
  );
}

// ==================== /admin/hr/holidays ====================
export function HrHolidaysPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', date: '', type: 'Public', isOptional: false, description: '' });

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getHolidays();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.updateHoliday(editing.id, form);
      else await api.createHoliday(form);
      toast.success('Holiday saved.');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save holiday');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Holiday Management</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Manage public, company, and optional holidays synced with employee attendance calendars.
        </p>
      </div>

      <DataTable
        title="Holidays"
        tableKey="hr-holidays"
        loading={loading}
        data={items}
        exportFilename="tps-holidays"
        columns={[
          { key: 'date', label: 'Date', mandatory: true },
          { key: 'name', label: 'Holiday Name', mandatory: true, render: (r) => <span className="font-semibold">{r.name}</span> },
          { key: 'type', label: 'Type', render: (r) => <StatusBadge status={r.type} /> },
          { key: 'isOptional', label: 'Optional', render: (r) => (r.isOptional ? 'Yes' : 'No') },
          { key: 'description', label: 'Description', render: (r) => r.description || '—' }
        ]}
        onEdit={(r) => {
          setEditing(r);
          setForm({ name: r.name, date: r.date, type: r.type, isOptional: Boolean(r.isOptional), description: r.description || '' });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          await api.deleteHoliday(r.id);
          toast.success('Holiday deleted.');
          load();
        }}
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm({ name: '', date: '', type: 'Public', isOptional: false, description: '' });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Holiday
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Holiday' : 'Add Holiday'} maxWidth="max-w-md">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div><label className={labelCls}>Holiday Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className={labelCls}>Date *</label><input type="date" required className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          <div>
            <label className={labelCls}>Type</label>
            <CustomSelect searchable={false} value={form.type} onChange={(val) => setForm({ ...form, type: val })} options={['Public', 'Company', 'Optional', 'Regional']} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isOptional} onChange={(e) => setForm({ ...form, isOptional: e.target.checked })} className="rounded accent-[#9E1B42]" />
            <span>Optional Holiday</span>
          </label>
          <div><label className={labelCls}>Description</label><textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">Save Holiday</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

// ==================== /admin/hr/shifts ====================
export function HrShiftsSettingsPage() {
  const toast = useToast();
  const [shifts, setShifts] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    startTime: '09:30',
    endTime: '18:30',
    requiredWorkingHours: 8,
    breakMinutes: 60,
    includeBreakInWorkingHours: false,
    gracePeriodMinutes: 15,
    halfDayThresholdHours: 4,
    overtimeThresholdHours: 9,
    isDefault: false
  });

  const load = async () => {
    setLoading(true);
    try {
      const [sList, cfg] = await Promise.all([api.getShifts(), api.getAttendanceSettings()]);
      setShifts(sList || []);
      if (cfg) setSettings(cfg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateAttendanceSettings(settings);
      toast.success('Attendance rules updated.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShift = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.updateShift(editing.id, form);
      else await api.createShift(form);
      toast.success('Shift saved.');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save shift');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Shift &amp; Attendance Settings</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Configure working hours, break rules, grace periods, half-day thresholds, and employee shifts.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className={`${cardCls} p-5 space-y-4 text-xs`}>
        <h3 className="font-heading font-bold text-sm">Global Attendance Rules</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div><label className={labelCls}>Default Shift Start</label><input type="time" className={inputCls} value={settings.defaultShiftStart || '09:30'} onChange={(e) => setSettings({ ...settings, defaultShiftStart: e.target.value })} /></div>
          <div><label className={labelCls}>Default Shift End</label><input type="time" className={inputCls} value={settings.defaultShiftEnd || '18:30'} onChange={(e) => setSettings({ ...settings, defaultShiftEnd: e.target.value })} /></div>
          <div><label className={labelCls}>Required Hours</label><input type="number" min="1" max="24" step="0.5" className={inputCls} value={settings.requiredWorkingHours ?? 8} onChange={(e) => setSettings({ ...settings, requiredWorkingHours: Number(e.target.value) })} /></div>
          <div><label className={labelCls}>Break (Minutes)</label><input type="number" min="0" max="240" className={inputCls} value={settings.breakMinutes ?? 60} onChange={(e) => setSettings({ ...settings, breakMinutes: Number(e.target.value) })} /></div>
          <div><label className={labelCls}>Grace Period (Mins)</label><input type="number" min="0" max="120" className={inputCls} value={settings.gracePeriodMinutes ?? 15} onChange={(e) => setSettings({ ...settings, gracePeriodMinutes: Number(e.target.value) })} /></div>
          <div><label className={labelCls}>Half-Day Threshold (Hrs)</label><input type="number" min="0.5" max="12" step="0.5" className={inputCls} value={settings.halfDayThresholdHours ?? 4} onChange={(e) => setSettings({ ...settings, halfDayThresholdHours: Number(e.target.value) })} /></div>
          <div><label className={labelCls}>Overtime Threshold (Hrs)</label><input type="number" min="4" max="24" step="0.5" className={inputCls} value={settings.overtimeThresholdHours ?? 9} onChange={(e) => setSettings({ ...settings, overtimeThresholdHours: Number(e.target.value) })} /></div>
          <div className="flex flex-col justify-end gap-1.5">
            <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(settings.includeBreakInWorkingHours)} onChange={(e) => setSettings({ ...settings, includeBreakInWorkingHours: e.target.checked })} className="rounded accent-[#9E1B42]" /><span>Include break in 8h</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={settings.requireClockInPhoto !== false} onChange={(e) => setSettings({ ...settings, requireClockInPhoto: e.target.checked })} className="rounded accent-[#9E1B42]" /><span>Require Clock-In Photo</span></label>
          </div>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold inline-flex items-center gap-1.5">
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Global Rules'}
        </button>
      </form>

      <DataTable
        title="Configured Shifts"
        tableKey="hr-shifts"
        loading={loading}
        data={shifts}
        exportFilename="tps-shifts"
        columns={[
          { key: 'code', label: 'Code', mandatory: true, render: (r) => <span className="font-mono font-bold text-[#9E1B42]">{r.code}</span> },
          { key: 'name', label: 'Shift Name', mandatory: true },
          { key: 'startTime', label: 'Timing', render: (r) => `${r.startTime} - ${r.endTime}` },
          { key: 'requiredWorkingHours', label: 'Required Hrs' },
          { key: 'gracePeriodMinutes', label: 'Grace (m)' },
          { key: 'isDefault', label: 'Default', render: (r) => (r.isDefault ? 'Yes' : 'No') }
        ]}
        onEdit={(r) => {
          setEditing(r);
          setForm({ ...r });
          setModalOpen(true);
        }}
        onDelete={async (r) => {
          await api.deleteShift(r.id);
          load();
        }}
        primaryAction={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm({ name: '', code: '', startTime: '09:30', endTime: '18:30', requiredWorkingHours: 8, breakMinutes: 60, includeBreakInWorkingHours: false, gracePeriodMinutes: 15, halfDayThresholdHours: 4, overtimeThresholdHours: 9, isDefault: false });
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Shift
          </button>
        }
      />

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Shift' : 'Add Shift'} maxWidth="max-w-lg">
        <form onSubmit={handleSaveShift} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Shift Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Shift Code *</label><input required className={inputCls} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
            <div><label className={labelCls}>Start Time *</label><input type="time" required className={inputCls} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></div>
            <div><label className={labelCls}>End Time *</label><input type="time" required className={inputCls} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></div>
            <div><label className={labelCls}>Required Hours</label><input type="number" min="1" max="24" className={inputCls} value={form.requiredWorkingHours} onChange={(e) => setForm({ ...form, requiredWorkingHours: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Grace Period (Mins)</label><input type="number" min="0" max="120" className={inputCls} value={form.gracePeriodMinutes} onChange={(e) => setForm({ ...form, gracePeriodMinutes: Number(e.target.value) })} /></div>
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(form.isDefault)} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="rounded accent-[#9E1B42]" /><span>Set as Default Shift</span></label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#9E1B42] text-white font-semibold">Save Shift</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

// ==================== /admin/hr/leaves ====================
export function HrLeavesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getLeaves();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Leave Management</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Approve or reject employee leave requests. Approved leaves automatically sync with attendance.
        </p>
      </div>

      <DataTable
        title="Leave Requests"
        tableKey="hr-leaves"
        loading={loading}
        data={items}
        exportFilename="tps-leaves"
        columns={[
          { key: 'employeeName', label: 'Employee', mandatory: true, render: (r) => <span className="font-semibold">{r.employeeName}</span> },
          { key: 'leaveType', label: 'Type' },
          { key: 'startDate', label: 'Period', render: (r) => `${r.startDate} to ${r.endDate} (${r.days}d)` },
          { key: 'reason', label: 'Reason', render: (r) => <span className="line-clamp-1 max-w-xs">{r.reason}</span> },
          { key: 'status', label: 'Status', mandatory: true, render: (r) => <StatusBadge status={r.status} /> }
        ]}
        extraRowActions={[
          {
            label: 'Approve',
            tooltip: 'Approve / Complete',
            icon: Check,
            show: (r) => r.status === 'Pending',
            onClick: async (r) => {
              await api.reviewLeave(r.id, { status: 'Approved' });
              toast.success('Leave approved.');
              load();
            }
          },
          {
            label: 'Reject',
            tooltip: 'Reject',
            icon: X,
            show: (r) => r.status === 'Pending',
            onClick: async (r) => {
              await api.reviewLeave(r.id, { status: 'Rejected' });
              toast.warning('Leave rejected.');
              load();
            }
          }
        ]}
      />
    </div>
  );
}

// ==================== /admin/hr/corrections ====================
export function HrCorrectionsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getAttendanceCorrections();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl">Attendance Corrections &amp; Approvals</h1>
        <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
          Review missed clock-ins, missed clock-outs, and camera exception requests with full audit history.
        </p>
      </div>

      <DataTable
        title="Correction Requests"
        tableKey="hr-corrections"
        loading={loading}
        data={items}
        exportFilename="tps-attendance-corrections"
        columns={[
          { key: 'employeeName', label: 'Employee', mandatory: true, render: (r) => <span className="font-semibold">{r.employeeName}</span> },
          { key: 'date', label: 'Date', mandatory: true },
          { key: 'correctionType', label: 'Type' },
          { key: 'reason', label: 'Reason', render: (r) => <span className="line-clamp-1 max-w-xs">{r.reason}</span> },
          { key: 'status', label: 'Status', mandatory: true, render: (r) => <StatusBadge status={r.status} /> }
        ]}
        extraRowActions={[
          {
            label: 'Approve',
            tooltip: 'Approve / Complete',
            icon: Check,
            show: (r) => r.status === 'Pending',
            onClick: async (r) => {
              await api.reviewAttendanceCorrection(r.id, { status: 'Approved' });
              toast.success('Correction approved and attendance updated.');
              load();
            }
          },
          {
            label: 'Reject',
            tooltip: 'Reject',
            icon: X,
            show: (r) => r.status === 'Pending',
            onClick: async (r) => {
              await api.reviewAttendanceCorrection(r.id, { status: 'Rejected' });
              toast.warning('Correction rejected.');
              load();
            }
          }
        ]}
      />
    </div>
  );
}
