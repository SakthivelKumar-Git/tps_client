import React from 'react';
import { Filter, X } from 'lucide-react';
import CustomSelect from './CustomSelect';
import { inputCls } from '../../utils/crmUtils';

/**
 * Advanced filter toolbar for System Audit & Activity Logs.
 */
export default function AuditFilterToolbar({
  filters,
  facets = { modules: [], actions: [], roles: [], users: [] },
  onChange,
  onClear
}) {
  const hasActiveFilters =
    filters.startDate ||
    filters.endDate ||
    (filters.userId && filters.userId !== 'All') ||
    (filters.role && filters.role !== 'All') ||
    (filters.module && filters.module !== 'All') ||
    (filters.action && filters.action !== 'All') ||
    (filters.status && filters.status !== 'All');

  return (
    <div className="bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172B45] dark:text-[#F5F6FA]">
          <Filter className="w-3.5 h-3.5 text-[#6255F5]" />
          <span>Audit Log Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) => onChange('startDate', e.target.value)}
            className={`${inputCls} !py-1.5 !text-xs`}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) => onChange('endDate', e.target.value)}
            className={`${inputCls} !py-1.5 !text-xs`}
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            Employee / User
          </label>
          <CustomSelect
            size="sm"
            searchable
            value={filters.userId || 'All'}
            onChange={(val) => onChange('userId', val)}
            options={[
              { value: 'All', label: 'All Users' },
              ...(facets.users || []).map((u) => ({
                value: u.id,
                label: `${u.name} (${u.email})`
              }))
            ]}
            ariaLabel="Filter by Employee"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            Role
          </label>
          <CustomSelect
            size="sm"
            searchable={(facets.roles || []).length > 6}
            value={filters.role || 'All'}
            onChange={(val) => onChange('role', val)}
            options={[
              { value: 'All', label: 'All Roles' },
              ...(facets.roles || []).map((r) => ({ value: r, label: r }))
            ]}
            ariaLabel="Filter by Role"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            Module
          </label>
          <CustomSelect
            size="sm"
            searchable={(facets.modules || []).length > 6}
            value={filters.module || 'All'}
            onChange={(val) => onChange('module', val)}
            options={[
              { value: 'All', label: 'All Modules' },
              ...(facets.modules || []).map((m) => ({ value: m, label: m }))
            ]}
            ariaLabel="Filter by Module"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            Action Type
          </label>
          <CustomSelect
            size="sm"
            searchable={(facets.actions || []).length > 6}
            value={filters.action || 'All'}
            onChange={(val) => onChange('action', val)}
            options={[
              { value: 'All', label: 'All Actions' },
              ...(facets.actions || []).map((a) => ({ value: a, label: a }))
            ]}
            ariaLabel="Filter by Action"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3] mb-1">
            Status
          </label>
          <CustomSelect
            size="sm"
            searchable={false}
            value={filters.status || 'All'}
            onChange={(val) => onChange('status', val)}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'success', label: 'Success' },
              { value: 'failed', label: 'Failed' }
            ]}
            ariaLabel="Filter by Status"
          />
        </div>
      </div>
    </div>
  );
}
