import React, { useEffect } from 'react';
import { X, ShieldCheck, User, Clock, Layers, Globe, Monitor } from 'lucide-react';
import { formatDate } from '../../utils/crmUtils';

function KeyValueSection({ title, data, accent = 'slate' }) {
  if (!data || (typeof data === 'object' && Object.keys(data).length === 0)) {
    return null;
  }

  const entries = typeof data === 'object' && !Array.isArray(data)
    ? Object.entries(data)
    : [['Value', data]];

  const borderCls =
    accent === 'previous'
      ? 'border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/5'
      : accent === 'updated'
        ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/5'
        : 'border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530]';

  return (
    <div className={`rounded-xl border p-3.5 space-y-2 ${borderCls}`}>
      <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
        {title}
      </div>
      <div className="divide-y divide-[#E5EAF2]/70 dark:divide-[#30313D]/70 text-xs">
        {entries.map(([key, val]) => (
          <div key={key} className="py-1.5 flex items-start justify-between gap-3">
            <span className="font-medium text-[#64748B] dark:text-[#A1A4B3] shrink-0">{key}</span>
            <span className="font-semibold text-[#172B45] dark:text-[#F5F6FA] text-end break-all">
              {val === null || val === undefined || val === ''
                ? '—'
                : typeof val === 'object'
                  ? JSON.stringify(val)
                  : String(val)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Read-only slide-over drawer for Super Admin / authorized audit viewers
 * to inspect complete audit activity details.
 */
export default function AuditDetailDrawer({ record, loading = false, onClose }) {
  useEffect(() => {
    if (!record && !loading) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [record, loading, onClose]);

  if (!record && !loading) return null;

  const deviceInfo =
    record?.metadata?.userAgent ||
    record?.metadata?.device ||
    record?.metadata?.browser ||
    '';

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Audit Record Details"
        className="relative w-full max-w-lg h-full bg-white dark:bg-[#1D1E26] border-s border-[#E5EAF2] dark:border-[#30313D] shadow-2xl flex flex-col z-10"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading font-bold text-sm text-[#172B45] dark:text-[#F5F6FA] truncate">
                Audit Activity Details
              </h3>
              <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                Read-only security &amp; compliance record
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Audit Drawer"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {loading ? (
            <div className="py-12 text-center text-[#64748B] dark:text-[#A1A4B3]">
              Loading audit record details...
            </div>
          ) : (
            <>
              {/* Actor & Timestamp */}
              <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[#172B45] dark:text-[#F5F6FA]">
                    <User className="w-4 h-4 text-[#6255F5]" />
                    <span>{record.performedByName || 'System'}</span>
                  </div>
                  {record.userRole && (
                    <span className="px-2 py-0.5 rounded-full bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF] text-[10px] font-bold">
                      {record.userRole}
                    </span>
                  )}
                </div>
                {record.performedByEmail && (
                  <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                    Email: <span className="font-medium text-[#172B45] dark:text-[#F5F6FA]">{record.performedByEmail}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(record.createdAt, true)}</span>
                </div>
              </div>

              {/* Action & Target Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                    Module
                  </div>
                  <div className="mt-1 font-semibold text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#6255F5]" />
                    <span>{record.module || record.entityType || 'CRM'}</span>
                  </div>
                </div>
                <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                    Action Performed
                  </div>
                  <div className="mt-1 font-mono font-bold text-[#6255F5] dark:text-[#7185FF] text-[11px] break-all">
                    {record.action}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                    Target Record
                  </div>
                  <div className="mt-1 font-semibold text-[#172B45] dark:text-[#F5F6FA] break-words">
                    {record.targetLabel || record.entityRef || record.entityType || '—'}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                    Target Record ID
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#172B45] dark:text-[#F5F6FA] break-all">
                    {record.targetId || record.entityId || '—'}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
                  Activity Description
                </div>
                <p className="text-xs text-[#172B45] dark:text-[#F5F6FA] leading-relaxed">
                  {record.description}
                </p>
              </div>

              {/* Previous & Updated Values */}
              <KeyValueSection
                title="Previous Values"
                data={record.previousValues}
                accent="previous"
              />
              <KeyValueSection
                title="Updated Values"
                data={record.newValues || record.changes}
                accent="updated"
              />

              {/* Network & Device */}
              {(record.ipAddress || deviceInfo) && (
                <div className="rounded-xl border border-[#E5EAF2] dark:border-[#30313D] p-3.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                    Session &amp; Device Context
                  </div>
                  {record.ipAddress && (
                    <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>IP Address: <strong className="text-[#172B45] dark:text-[#F5F6FA]">{record.ipAddress}</strong></span>
                    </div>
                  )}
                  {deviceInfo && (
                    <div className="flex items-start gap-2 text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                      <Monitor className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="break-all">{deviceInfo}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
          <span>Audit logs are immutable and read-only.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#6255F5] text-white text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
