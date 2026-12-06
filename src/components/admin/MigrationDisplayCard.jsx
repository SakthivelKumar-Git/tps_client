import React from 'react';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../../utils/crmUtils';

/**
 * Displays a MongoDB migration record with its human-readable title, description,
 * status, applied timestamp, and any failure error — never exposing technical filenames.
 */
export default function MigrationDisplayCard({ migration }) {
  if (!migration) return null;
  const isApplied = migration.status === 'applied';
  const isFailed = migration.status === 'failed';

  return (
    <div className="p-3.5 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] flex items-start justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <span
          className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
            isFailed
              ? 'bg-red-500/10 text-red-600 dark:text-red-400'
              : isApplied
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
          }`}
        >
          {isFailed ? (
            <AlertTriangle className="w-4 h-4" />
          ) : isApplied ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Clock className="w-4 h-4" />
          )}
        </span>

        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA]">
            {migration.title || `Database Update ${migration.version || ''}`}
          </div>
          {migration.description && (
            <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] mt-0.5 leading-relaxed">
              {migration.description}
            </p>
          )}
          <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] mt-1">
            {migration.appliedAt ? `Applied: ${formatDate(migration.appliedAt, true)}` : 'Pending execution'}
          </div>
          {isFailed && migration.error && (
            <div className="mt-1.5 text-[11px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-lg border border-red-200 dark:border-red-500/30">
              {migration.error}
            </div>
          )}
        </div>
      </div>

      <StatusBadge status={isFailed ? 'Failed' : isApplied ? 'Active' : 'Pending'} />
    </div>
  );
}
