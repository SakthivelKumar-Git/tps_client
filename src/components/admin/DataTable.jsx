import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Download,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { exportToCsv } from '../../utils/crmUtils';
import { useAuth } from '../../context/AuthContext';
import {
  buildTableKey,
  getSavedVisibleColumns,
  persistTableColumns,
  resolveVisibleColumns
} from '../../utils/tablePreferences';
import { ConfirmDialog } from './AdminModal';
import CustomSelect from './CustomSelect';
import ActionColumn from './ActionColumn';
import ColumnVisibilityManager from './ColumnVisibilityManager';
import Tooltip from '../common/Tooltip';

export default function DataTable({
  title,
  tableKey,
  columns = [],
  data = [],
  loading = false,
  error = '',
  onRetry,
  pagination = { total: 0, page: 1, limit: 15, totalPages: 1 },
  onPageChange,
  onLimitChange,
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  sortBy = '',
  sortOrder = 'desc',
  onSortChange,
  filters = [],
  filterValues = {},
  onFilterChange,
  onClearFilters,
  showDateRange = false,
  dateRange = { startDate: '', endDate: '' },
  onDateRangeChange,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onView,
  onEdit,
  onDelete,
  statusOptions = [],
  onStatusChange,
  extraRowActions = [],
  primaryAction,
  exportFilename = 'tps-export',
  emptyTitle = 'No records found',
  emptySubtitle = 'Try adjusting your search or filter criteria.'
}) {
  const { user, updateUserTablePreferences } = useAuth() || {};
  const userId = user?.id || user?._id || null;
  const resolvedTableKey = useMemo(
    () => buildTableKey(tableKey, exportFilename, title),
    [tableKey, exportFilename, title]
  );
  const safeColumns = useMemo(() => (Array.isArray(columns) ? columns : []), [columns]);
  const safeData = Array.isArray(data) ? data : [];

  const [localSearch, setLocalSearch] = useState(search);
  const [visibleColKeys, setVisibleColKeys] = useState(() =>
    getSavedVisibleColumns({ user, tableKey: resolvedTableKey, columns: safeColumns })
  );
  const [openMenuRowId, setOpenMenuRowId] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Re-hydrate when user or tableKey changes (e.g. account switch or route change)
  useEffect(() => {
    setVisibleColKeys(
      getSavedVisibleColumns({ user, tableKey: resolvedTableKey, columns: safeColumns })
    );
  }, [userId, resolvedTableKey, user?.tablePreferences?.[resolvedTableKey], safeColumns.length]);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (onSearchChange && localSearch !== search) {
        onSearchChange(localSearch);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [localSearch]);

  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('[data-row-menu]')) {
        setOpenMenuRowId(null);
      }
    };
    const keyHandler = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuRowId(null);
      }
    };
    const scrollHandler = () => setOpenMenuRowId(null);
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', keyHandler);
    window.addEventListener('scroll', scrollHandler, true);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', keyHandler);
      window.removeEventListener('scroll', scrollHandler, true);
    };
  }, []);

  const visibleColumns = useMemo(
    () => safeColumns.filter((c) => visibleColKeys.includes(c.key)),
    [safeColumns, visibleColKeys]
  );

  const toggleColumn = (key) => {
    const col = safeColumns.find((c) => c.key === key);
    if (col?.mandatory) return;
    setVisibleColKeys((prev) => {
      const exists = prev.includes(key);
      if (exists && prev.length <= 1) return prev;
      const rawNext = exists ? prev.filter((k) => k !== key) : [...prev, key];
      const next = resolveVisibleColumns(safeColumns, rawNext);
      persistTableColumns({
        userId,
        tableKey: resolvedTableKey,
        visibleColumns: next,
        onLocalSync: updateUserTablePreferences
      });
      return next;
    });
  };

  const resetColumns = () => {
    const allKeys = resolveVisibleColumns(safeColumns, null);
    setVisibleColKeys(allKeys);
    persistTableColumns({
      userId,
      tableKey: resolvedTableKey,
      visibleColumns: allKeys,
      onLocalSync: updateUserTablePreferences
    });
  };

  const activeChips = filters
    .filter((f) => filterValues[f.key] && filterValues[f.key] !== 'All')
    .map((f) => ({ key: f.key, label: `${f.label}: ${filterValues[f.key]}` }));
  if (dateRange?.startDate || dateRange?.endDate) {
    activeChips.push({
      key: '__dateRange',
      label: `Date: ${dateRange.startDate || '...'} to ${dateRange.endDate || '...'}`
    });
  }

  const allSelected = safeData.length > 0 && safeData.every((r) => selectedIds.includes(r.id || r._id));
  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(safeData.map((r) => r.id || r._id));
    }
  };
  const toggleOne = (id) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const hasActions = Boolean(onView || onEdit || onDelete || extraRowActions.length > 0);

  return (
    <div className="bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl shadow-crm-card dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-[#E5EAF2] dark:border-white/[0.08] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Search + Count */}
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {onSearchChange && (
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#64748B] dark:text-[#A1A4B3] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full ps-9 pe-8 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs text-[#172B45] dark:text-[#F5F6FA] placeholder-[#64748B] dark:placeholder-[#A1A4B3] focus:outline-none focus:ring-2 focus:ring-[#6255F5]/40"
                />
                {localSearch && (
                  <Tooltip content="Clear search">
                    <button
                      type="button"
                      onClick={() => setLocalSearch('')}
                      aria-label="Clear search"
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                )}
              </div>
            )}
            <span className="text-xs font-medium text-[#64748B] dark:text-[#A1A4B3]">
              {onPageChange ? (pagination?.total ?? safeData.length) : safeData.length} {title ? title.toLowerCase() : 'records'}
            </span>
          </div>

          {/* Right: Export, Column Visibility, Primary Action */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportToCsv(exportFilename, safeData, visibleColumns)}
              disabled={safeData.length === 0}
              className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] hover:bg-slate-50 dark:hover:bg-[#2c2d3a] text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA] inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <ColumnVisibilityManager
              columns={safeColumns}
              visibleKeys={visibleColKeys}
              onToggleColumn={toggleColumn}
              onResetDefault={resetColumns}
            />

            {primaryAction}
          </div>
        </div>

        {/* Filters Row */}
        {(filters.length > 0 || showDateRange) && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] dark:text-[#A1A4B3]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters:
            </span>

            {filters.map((f) => {
              const opts = [
                { value: 'All', label: `${f.label}: All` },
                ...(f.options || []).map((opt) =>
                  typeof opt === 'object' ? opt : { value: opt, label: `${f.label}: ${opt}` }
                )
              ];
              return (
                <CustomSelect
                  key={f.key}
                  size="sm"
                  searchable={opts.length > 7}
                  value={filterValues[f.key] || 'All'}
                  onChange={(val) => onFilterChange && onFilterChange(f.key, val)}
                  options={opts}
                  className="min-w-[140px]"
                  ariaLabel={`Filter by ${f.label}`}
                />
              );
            })}

            {showDateRange && onDateRangeChange && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateRange.startDate || ''}
                  onChange={(e) => onDateRangeChange({ ...dateRange, startDate: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs text-[#172B45] dark:text-[#F5F6FA]"
                  title="From Date"
                />
                <span className="text-xs text-[#64748B] dark:text-[#A1A4B3]">–</span>
                <input
                  type="date"
                  value={dateRange.endDate || ''}
                  onChange={(e) => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs text-[#172B45] dark:text-[#F5F6FA]"
                  title="To Date"
                />
              </div>
            )}

            {/* Active filter chips */}
            {activeChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6255F5]/10 dark:bg-[#7185FF]/15 text-[#6255F5] dark:text-[#7185FF] text-[11px] font-semibold"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (chip.key === '__dateRange' && onDateRangeChange) {
                      onDateRangeChange({ startDate: '', endDate: '' });
                    } else if (onFilterChange) {
                      onFilterChange(chip.key, 'All');
                    }
                  }}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {activeChips.length > 0 && onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="text-[11px] font-semibold text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5] dark:hover:text-[#7185FF] underline ml-1"
              >
                Clear all ({activeChips.length})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table Body */}
      {error ? (
        <div className="p-10 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#172B45] dark:text-[#F5F6FA]">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5346e0] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-[#F4F7FC] dark:bg-[#242530] border-b border-[#E5EAF2] dark:border-[#30313D] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
                {selectable && (
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="rounded accent-[#6255F5]"
                    />
                  </th>
                )}
                {visibleColumns.map((col) => (
                  <th key={col.key} className={`py-3.5 px-4 whitespace-nowrap ${col.headerClassName || ''}`}>
                    {col.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(col.key)}
                        className="inline-flex items-center gap-1 hover:text-[#172B45] dark:hover:text-[#F5F6FA] transition-colors"
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown
                          className={`w-3 h-3 ${
                            sortBy === col.key ? 'text-[#6255F5] dark:text-[#7185FF]' : 'opacity-40'
                          }`}
                        />
                      </button>
                    ) : (
                      <span>{col.label}</span>
                    )}
                  </th>
                ))}
                {hasActions && <th className="py-3.5 px-4 text-end whitespace-nowrap">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2] dark:divide-white/[0.06] text-xs">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    {selectable && (
                      <td className="py-4 px-4">
                        <div className="w-4 h-4 rounded tps-shimmer" />
                      </td>
                    )}
                    {visibleColumns.map((c) => (
                      <td key={c.key} className="py-4 px-4">
                        <div className="h-3.5 rounded-lg w-24 tps-shimmer" />
                      </td>
                    ))}
                    {hasActions && (
                      <td className="py-4 px-4 text-end">
                        <div className="h-6 w-16 rounded-lg ms-auto tps-shimmer" />
                      </td>
                    )}
                  </tr>
                ))
              ) : safeData.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumns.length + (selectable ? 1 : 0) + (hasActions ? 1 : 0)}
                    className="py-12 px-4 text-center"
                  >
                    <p className="font-heading font-bold text-sm text-[#172B45] dark:text-[#F5F6FA]">
                      {emptyTitle}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#A1A4B3] mt-1">{emptySubtitle}</p>
                  </td>
                </tr>
              ) : (
                safeData.map((row, rowIndex) => {
                  const rowId = row.id || row._id || rowIndex;
                  const isMenuOpen = openMenuRowId === rowId;
                  return (
                    <tr
                      key={rowId}
                      className="hover:bg-[#F4F7FC]/70 dark:hover:bg-[#242530]/60 transition-colors"
                    >
                      {selectable && (
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(rowId)}
                            onChange={() => toggleOne(rowId)}
                            className="rounded accent-[#6255F5]"
                          />
                        </td>
                      )}
                      {visibleColumns.map((col) => (
                        <td
                          key={col.key}
                          className={`py-3.5 px-4 text-[#172B45] dark:text-[#F5F6FA] ${col.cellClassName || ''}`}
                        >
                          {col.render ? col.render(row, rowIndex) : row[col.key] ?? '—'}
                        </td>
                      ))}
                      {hasActions && (
                        <ActionColumn
                          row={row}
                          onView={onView}
                          onEdit={onEdit}
                          onDelete={onDelete ? (r) => setDeleteTarget(r) : undefined}
                          extraRowActions={extraRowActions}
                          isMenuOpen={isMenuOpen}
                          menuPos={menuPos}
                          onToggleMenu={(e) => {
                            if (isMenuOpen) {
                              setOpenMenuRowId(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const openUp = window.innerHeight - rect.bottom < 220;
                            const isRtl = document.documentElement.dir === 'rtl';
                            setMenuPos({
                              top: openUp ? undefined : rect.bottom + 6,
                              bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
                              right: isRtl ? undefined : Math.max(12, window.innerWidth - rect.right),
                              left: isRtl ? Math.max(12, rect.left) : undefined
                            });
                            setOpenMenuRowId(rowId);
                          }}
                          onCloseMenu={() => setOpenMenuRowId(null)}
                        />
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Pagination */}
      {onPageChange && (
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5EAF2] dark:border-[#30313D] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#A1A4B3]">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <CustomSelect
              size="sm"
              searchable={false}
              value={String(pagination.limit || 15)}
              onChange={(val) => onLimitChange && onLimitChange(Number(val))}
              options={[10, 15, 25, 50].map((sz) => ({ value: String(sz), label: String(sz) }))}
              className="w-[74px]"
              ariaLabel="Rows per page"
            />
            <span>
              Page <strong className="text-[#172B45] dark:text-[#F5F6FA]">{pagination.page || 1}</strong> of{' '}
              <strong className="text-[#172B45] dark:text-[#F5F6FA]">{pagination.totalPages || 1}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip content="Previous Page">
              <button
                type="button"
                aria-label="Previous Page"
                disabled={(pagination.page || 1) <= 1}
                onClick={() => onPageChange((pagination.page || 1) - 1)}
                className="p-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-[#1D1E26]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="Next Page">
              <button
                type="button"
                aria-label="Next Page"
                disabled={(pagination.page || 1) >= (pagination.totalPages || 1)}
                onClick={() => onPageChange((pagination.page || 1) + 1)}
                className="p-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-[#1D1E26]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message="Are you sure you want to permanently remove this record? This action cannot be undone."
        confirmLabel="Delete Record"
        loading={deleting}
      />
    </div>
  );
}
