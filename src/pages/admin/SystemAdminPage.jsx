import React, { useState, useEffect, useCallback } from 'react';
import { Server, Database, Activity, HardDrive, Bell, RefreshCw, Save, Send, Clock } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/admin/DataTable';
import MigrationDisplayCard from '../../components/admin/MigrationDisplayCard';
import AuditFilterToolbar from '../../components/admin/AuditFilterToolbar';
import AuditDetailDrawer from '../../components/admin/AuditDetailDrawer';
import { useToast } from '../../components/admin/FeedbackModals';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

const DEFAULT_AUDIT_FILTERS = {
  startDate: '',
  endDate: '',
  userId: 'All',
  role: 'All',
  module: 'All',
  action: 'All',
  status: 'All'
};

export default function SystemAdminPage() {
  const toast = useToast();
  const { user, hasAnyPermission } = useAuth() || {};
  const canViewAuditDetails =
    user?.role === 'Super Admin' || hasAnyPermission?.('audit.view', 'system.view', '*');
  const canManageSystem =
    user?.role === 'Super Admin' || hasAnyPermission?.('system.manage', '*');

  const [health, setHealth] = useState(null);
  const [config, setConfig] = useState({ warrantyReminderDays: 30, amcReminderDays: 30, timeSlots: [] });
  const [slotsText, setSlotsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [runningCron, setRunningCron] = useState(false);

  // Audit Logs state (server-side filtered & paginated)
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [facets, setFacets] = useState({ modules: [], actions: [], roles: [], users: [] });
  const [auditFilters, setAuditFilters] = useState(DEFAULT_AUDIT_FILTERS);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditPagination, setAuditPagination] = useState({ total: 0, page: 1, limit: 25, totalPages: 1 });

  // Super Admin Audit Detail Drawer
  const [selectedLog, setSelectedLog] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadHealthAndConfig = useCallback(async () => {
    setLoading(true);
    try {
      const [h, c] = await Promise.all([api.getSystemHealth(), api.getSystemConfig()]);
      setHealth(h);
      if (c) {
        setConfig(c);
        setSlotsText((c.timeSlots || []).join('\n'));
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load system diagnostics');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadLogs = useCallback(
    async (pageOverride) => {
      setLogsLoading(true);
      try {
        const res = await api.getSystemLogs({
          page: pageOverride ?? auditPagination.page,
          limit: auditPagination.limit,
          search: auditSearch || undefined,
          startDate: auditFilters.startDate || undefined,
          endDate: auditFilters.endDate || undefined,
          userId: auditFilters.userId !== 'All' ? auditFilters.userId : undefined,
          role: auditFilters.role !== 'All' ? auditFilters.role : undefined,
          module: auditFilters.module !== 'All' ? auditFilters.module : undefined,
          action: auditFilters.action !== 'All' ? auditFilters.action : undefined,
          status: auditFilters.status !== 'All' ? auditFilters.status : undefined
        });
        setLogs(res?.data || []);
        if (res?.facets) setFacets(res.facets);
        if (res?.pagination) setAuditPagination(res.pagination);
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to load audit logs');
      } finally {
        setLogsLoading(false);
      }
    },
    [auditPagination.page, auditPagination.limit, auditSearch, auditFilters, toast]
  );

  useEffect(() => {
    loadHealthAndConfig();
  }, [loadHealthAndConfig]);

  useEffect(() => {
    loadLogs(1);
  }, [auditSearch, auditFilters, auditPagination.limit]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSystemConfig({
        warrantyReminderDays: Number(config.warrantyReminderDays || 30),
        amcReminderDays: Number(config.amcReminderDays || 30),
        timeSlots: slotsText.split('\n').map((s) => s.trim()).filter(Boolean)
      });
      toast.success('System & notification settings saved');
      loadHealthAndConfig();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update system configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleRunRemindersNow = async () => {
    setRunningCron(true);
    try {
      const res = await api.runSystemReminders();
      const log = res?.data?.log;
      if (log) {
        toast.success(
          `Reminders executed: ${log.warranty?.created || 0} warranty, ${log.amc?.created || 0} AMC, ${log.followUp?.created || 0} follow-up alerts.`
        );
      } else {
        toast.success('Reminder cycle completed.');
      }
      loadHealthAndConfig();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to run reminder cycle');
    } finally {
      setRunningCron(false);
    }
  };

  const handleTestNotif = async () => {
    try {
      await api.sendTestNotification();
      toast.success('Internal test notification dispatched');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send test notification');
    }
  };

  const handleViewAuditRecord = async (row) => {
    setSelectedLog(row);
    setDetailLoading(true);
    try {
      const full = await api.getSystemLogById(row.id || row._id);
      if (full) setSelectedLog(full);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not load full audit details');
    } finally {
      setDetailLoading(false);
    }
  };

  const lastCronRun = health?.reminderScheduler?.lastRun;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">System Administration &amp; Health</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Monitor API runtime, database latency, migrations, automated reminders, and audit logs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestNotif}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#242530]"
          >
            <Send className="w-3.5 h-3.5 text-[#6255F5]" /> Test Notification
          </button>
          <button
            type="button"
            onClick={() => {
              loadHealthAndConfig();
              loadLogs();
            }}
            className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Telemetry
          </button>
        </div>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={`${cardCls} p-5 flex items-start justify-between`}>
          <div>
            <div className="text-xs text-[#64748B]">Database Status</div>
            <div className="font-heading font-bold text-lg mt-1 text-emerald-600">
              {loading
                ? '...'
                : ['connected', 'healthy', 'up', 'live'].includes(String(health?.database?.status || '').toLowerCase())
                  ? `Database is Live (${health?.database?.latencyMs ?? '-'}ms)`
                  : `${health?.database?.status || 'Disconnected'} (${health?.database?.latencyMs ?? '-'}ms)`}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">{health?.database?.name}</div>
          </div>
          <Database className="w-5 h-5 text-emerald-600" />
        </div>
        <div className={`${cardCls} p-5 flex items-start justify-between`}>
          <div>
            <div className="text-xs text-[#64748B]">Node Process &amp; Memory</div>
            <div className="font-heading font-bold text-lg mt-1">{loading ? '...' : `${health?.memory?.heapUsedMB || 0} MB Heap`}</div>
            <div className="text-[11px] text-[#64748B] mt-0.5">{health?.nodeVersion} · {health?.platform}</div>
          </div>
          <Server className="w-5 h-5 text-[#6255F5]" />
        </div>
        <div className={`${cardCls} p-5 flex items-start justify-between`}>
          <div>
            <div className="text-xs text-[#64748B]">File Storage</div>
            <div className="font-heading font-bold text-lg mt-1">{loading ? '...' : `${health?.storage?.uploadsFiles || 0} files`}</div>
            <div className="text-[11px] text-[#64748B] mt-0.5">{health?.storage?.uploadsSizeKB || 0} KB total</div>
          </div>
          <HardDrive className="w-5 h-5 text-[#FF8A24]" />
        </div>
        <div className={`${cardCls} p-5 flex items-start justify-between`}>
          <div>
            <div className="text-xs text-[#64748B]">Server Uptime</div>
            <div className="font-heading font-bold text-lg mt-1">{loading ? '...' : `${Math.floor((health?.uptimeSeconds || 0) / 60)} min`}</div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Active Users: {health?.activeUsers ?? 0}</div>
          </div>
          <Activity className="w-5 h-5 text-blue-600" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Schema Migrations (Human-Readable Titles) */}
        <div className={`${cardCls} p-5 space-y-3`}>
          <h3 className="font-heading font-bold text-sm">MongoDB Migration Versions</h3>
          <div className="space-y-2.5 text-xs">
            {(health?.migrations || []).map((m) => (
              <MigrationDisplayCard key={m.version} migration={m} />
            ))}
          </div>
        </div>

        {/* Technical & Notification Config + Reminder Scheduler Status */}
        <form onSubmit={handleSaveConfig} className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-heading font-bold text-sm">
              <Bell className="w-4 h-4 text-[#6255F5]" /> Technical &amp; Notification Configuration
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
              <Clock className="w-3.5 h-3.5" /> IST (Asia/Kolkata)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Warranty Reminder (Days)</label>
              <input
                type="number"
                min="1"
                max="365"
                className={inputCls}
                value={config.warrantyReminderDays}
                onChange={(e) => setConfig({ ...config, warrantyReminderDays: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>AMC Expiry Reminder (Days)</label>
              <input
                type="number"
                min="1"
                max="365"
                className={inputCls}
                value={config.amcReminderDays}
                onChange={(e) => setConfig({ ...config, amcReminderDays: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Active Time Slots (one per line)</label>
            <textarea rows={3} className={inputCls} value={slotsText} onChange={(e) => setSlotsText(e.target.value)} />
          </div>

          {lastCronRun && (
            <div className="p-2.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] text-[11px] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-[#A1A4B3]">
                Last Cron Run: <strong className="text-[#172B45] dark:text-[#F5F6FA]">{formatDate(lastCronRun.createdAt, true)}</strong> ({lastCronRun.status})
              </span>
              <span className="text-[#64748B] dark:text-[#A1A4B3]">
                Sent: {lastCronRun.warranty?.created || 0} Warranty · {lastCronRun.amc?.created || 0} AMC · {lastCronRun.followUp?.created || 0} Follow-up
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save System Config'}
            </button>
            {canManageSystem && (
              <button
                type="button"
                onClick={handleRunRemindersNow}
                disabled={runningCron}
                className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#242530] disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${runningCron ? 'animate-spin' : ''}`} />
                <span>{runningCron ? 'Running...' : 'Run Reminders Now'}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Audit Filter Toolbar */}
      <AuditFilterToolbar
        filters={auditFilters}
        facets={facets}
        onChange={(key, val) => setAuditFilters((prev) => ({ ...prev, [key]: val }))}
        onClear={() => {
          setAuditFilters(DEFAULT_AUDIT_FILTERS);
          setAuditSearch('');
        }}
      />

      {/* Audit & System Activity Logs */}
      <DataTable
        title="System Audit & Activity Logs"
        tableKey="system-audit-logs"
        loading={logsLoading}
        data={logs}
        pagination={auditPagination}
        onPageChange={(p) => loadLogs(p)}
        onLimitChange={(limit) => setAuditPagination((prev) => ({ ...prev, limit, page: 1 }))}
        search={auditSearch}
        onSearchChange={setAuditSearch}
        searchPlaceholder="Search employee name, email, module, action, target ID, description..."
        onView={canViewAuditDetails ? handleViewAuditRecord : undefined}
        exportFilename="tps-system-audit-logs"
        columns={[
          { key: 'createdAt', label: 'Timestamp', mandatory: true, render: (r) => formatDate(r.createdAt, true) },
          { key: 'module', label: 'Module', render: (r) => r.module || r.entityType },
          { key: 'action', label: 'Action', render: (r) => <span className="font-mono font-bold text-[#6255F5] text-[11px]">{r.action}</span> },
          {
            key: 'performedByName',
            label: 'Actor',
            render: (r) => (
              <div>
                <div className="font-semibold">{r.performedByName || 'System'}</div>
                {r.performedByEmail && (
                  <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3]">{r.performedByEmail}</div>
                )}
              </div>
            )
          },
          {
            key: 'userRole',
            label: 'Role',
            render: (r) =>
              r.userRole ? (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#242530] text-[10px] font-semibold">
                  {r.userRole}
                </span>
              ) : (
                '—'
              )
          },
          { key: 'targetLabel', label: 'Target', render: (r) => r.targetLabel || r.entityRef || r.targetId || '—' },
          { key: 'description', label: 'Details', render: (r) => <span className="line-clamp-1 max-w-xs">{r.description}</span> }
        ]}
      />

      <AuditDetailDrawer
        record={selectedLog}
        loading={detailLoading}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
