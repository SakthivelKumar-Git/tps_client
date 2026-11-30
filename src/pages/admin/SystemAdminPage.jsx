import React, { useState, useEffect, useCallback } from 'react';
import { Server, Database, Activity, HardDrive, Bell, RefreshCw, Save, Send } from 'lucide-react';
import { api } from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import StatusBadge from '../../components/admin/StatusBadge';
import { useToast } from '../../components/admin/FeedbackModals';
import { formatDate, inputCls, labelCls, cardCls } from '../../utils/crmUtils';

export default function SystemAdminPage() {
  const toast = useToast();
  const [health, setHealth] = useState(null);
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({ warrantyReminderDays: 30, amcReminderDays: 30, timeSlots: [] });
  const [slotsText, setSlotsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [h, l, c] = await Promise.all([
        api.getSystemHealth(),
        api.getSystemLogs({ limit: 50 }),
        api.getSystemConfig()
      ]);
      setHealth(h);
      setLogs(l?.data || []);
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

  useEffect(() => {
    loadAll();
  }, []);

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
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update system configuration');
    } finally {
      setSaving(false);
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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl">System Administration &amp; Health</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Monitor API runtime, MongoDB cluster latency, migrations, storage consumption, and audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleTestNotif} className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-[#6255F5]" /> Test Notification
          </button>
          <button type="button" onClick={loadAll} className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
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
            <div className="text-xs text-[#64748B]">File Storage (`uploads/`)</div>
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
        {/* Schema Migrations */}
        <div className={`${cardCls} p-5 space-y-3`}>
          <h3 className="font-heading font-bold text-sm">MongoDB Migration Versions</h3>
          <div className="space-y-2 text-xs">
            {(health?.migrations || []).map((m) => (
              <div key={m.version} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono font-semibold">{m.name}</div>
                  <div className="text-[11px] text-[#64748B]">Applied: {m.appliedAt ? formatDate(m.appliedAt, true) : 'Pending'}</div>
                </div>
                <StatusBadge status={m.status === 'applied' ? 'Active' : 'Pending'} />
              </div>
            ))}
          </div>
        </div>

        {/* Technical & Notification Config */}
        <form onSubmit={handleSaveConfig} className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center gap-2 font-heading font-bold text-sm">
            <Bell className="w-4 h-4 text-[#6255F5]" /> Technical &amp; Notification Configuration
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Warranty Reminder (Days)</label>
              <input type="number" className={inputCls} value={config.warrantyReminderDays} onChange={(e) => setConfig({ ...config, warrantyReminderDays: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>AMC Expiry Reminder (Days)</label>
              <input type="number" className={inputCls} value={config.amcReminderDays} onChange={(e) => setConfig({ ...config, amcReminderDays: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Active Time Slots (one per line)</label>
            <textarea rows={3} className={inputCls} value={slotsText} onChange={(e) => setSlotsText(e.target.value)} />
          </div>
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5">
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save System Config'}
          </button>
        </form>
      </div>

      {/* Audit & System Activity Logs */}
      <DataTable
        title="System Audit & Activity Logs"
        loading={loading}
        data={logs}
        exportFilename="tps-system-audit-logs"
        columns={[
          { key: 'createdAt', label: 'Timestamp', render: (r) => formatDate(r.createdAt, true) },
          { key: 'module', label: 'Module', render: (r) => r.module || r.entityType },
          { key: 'action', label: 'Action', render: (r) => <span className="font-mono font-bold text-[#6255F5] text-[11px]">{r.action}</span> },
          { key: 'performedByName', label: 'Actor' },
          { key: 'targetLabel', label: 'Target', render: (r) => r.targetLabel || r.entityRef || '—' },
          { key: 'description', label: 'Details', render: (r) => <span className="line-clamp-1 max-w-xs">{r.description}</span> }
        ]}
      />
    </div>
  );
}
