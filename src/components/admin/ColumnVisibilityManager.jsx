import React, { useState, useRef, useEffect } from 'react';
import { Columns3, RotateCcw, Lock } from 'lucide-react';

/**
 * Reusable column visibility dropdown with per-user, per-module persistence
 * and Reset to Default support.
 */
export default function ColumnVisibilityManager({
  columns = [],
  visibleKeys = [],
  onToggleColumn,
  onResetDefault
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isCustomized =
    columns.length > 0 && visibleKeys.length > 0 && visibleKeys.length < columns.length;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
          isCustomized
            ? 'border-[#6255F5]/50 bg-[#6255F5]/5 dark:bg-[#7185FF]/10 text-[#6255F5] dark:text-[#7185FF]'
            : 'border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] hover:bg-slate-50 dark:hover:bg-[#2c2d3a] text-[#172B45] dark:text-[#F5F6FA]'
        }`}
      >
        <Columns3 className="w-3.5 h-3.5" />
        <span>Columns</span>
        {isCustomized && (
          <span className="px-1.5 py-0.2 rounded-full bg-[#6255F5] text-white text-[10px] font-bold">
            {visibleKeys.length}/{columns.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-1.5 w-56 bg-white dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] rounded-xl shadow-2xl p-2 z-30">
          <div className="px-2 py-1 mb-1 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A4B3]">
              Visible Columns
            </span>
            {onResetDefault && (
              <button
                type="button"
                onClick={onResetDefault}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto space-y-0.5">
            {columns.map((col) => {
              const checked = visibleKeys.includes(col.key);
              const isOnlyVisible = checked && visibleKeys.length <= 1;
              const disabled = Boolean(col.mandatory) || isOnlyVisible;

              return (
                <label
                  key={col.key}
                  className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs ${
                    disabled
                      ? 'opacity-70 cursor-not-allowed text-[#64748B] dark:text-[#A1A4B3]'
                      : 'hover:bg-slate-50 dark:hover:bg-[#1D1E26] text-[#172B45] dark:text-[#F5F6FA] cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => !disabled && onToggleColumn(col.key)}
                      className="rounded accent-[#6255F5]"
                    />
                    <span className="truncate">{col.label}</span>
                  </span>
                  {col.mandatory && <Lock className="w-3 h-3 text-[#94A3B8] shrink-0" />}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
