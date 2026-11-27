import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search, X, Loader2 } from 'lucide-react';

/**
 * Reusable accessible Custom Select Dropdown supporting Light & Dark themes,
 * keyboard navigation, optional search, clearable state, and loading/empty states.
 */
export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option...',
  disabled = false,
  loading = false,
  searchable,
  clearable = false,
  required = false,
  error = '',
  className = '',
  size = 'md',
  emptyText = 'No options available',
  ariaLabel
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const rootRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      (options || []).map((opt) =>
        typeof opt === 'object' && opt !== null
          ? { value: String(opt.value ?? ''), label: String(opt.label ?? opt.value ?? ''), sublabel: opt.sublabel || '' }
          : { value: String(opt), label: String(opt), sublabel: '' }
      ),
    [options]
  );

  const isSearchable = searchable ?? normalizedOptions.length > 6;

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return normalizedOptions;
    const q = search.trim().toLowerCase();
    return normalizedOptions.filter(
      (o) => o.label.toLowerCase().includes(q) || o.sublabel.toLowerCase().includes(q)
    );
  }, [normalizedOptions, search]);

  const selectedOption = normalizedOptions.find((o) => o.value === String(value ?? ''));

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && isSearchable) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }
    if (!open) {
      setSearch('');
      setHighlightIndex(-1);
    }
  }, [open, isSearchable]);

  const selectValue = (val) => {
    onChange && onChange(val);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (disabled || loading) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setOpen(true);
      setHighlightIndex(0);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(filteredOptions.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && highlightIndex >= 0 && filteredOptions[highlightIndex]) {
      e.preventDefault();
      selectValue(filteredOptions[highlightIndex].value);
    }
  };

  const sizeCls =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs rounded-xl min-h-[34px]'
      : 'px-3.5 py-2.5 text-xs rounded-xl min-h-[40px]';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {/* Hidden input keeps native HTML form required validation working */}
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value ?? ''}
          onChange={() => {}}
          className="sr-only pointer-events-none"
        />
      )}

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !disabled && !loading && setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2 text-left border transition-all focus:outline-none focus:ring-2 focus:ring-[#6255F5]/30 ${sizeCls} ${
          error
            ? 'border-red-500 bg-white dark:bg-[#242530]'
            : open
            ? 'border-[#6255F5] dark:border-[#7185FF] bg-white dark:bg-[#242530] ring-2 ring-[#6255F5]/20'
            : 'border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] hover:border-[#CBD5E1] dark:hover:border-[#4B4E62]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} text-[#172B45] dark:text-[#F5F6FA]`}
      >
        <span className={`truncate ${selectedOption ? 'font-medium' : 'text-[#64748B] dark:text-[#A1A4B3]'}`}>
          {loading ? 'Loading options...' : selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0 text-[#64748B] dark:text-[#A1A4B3]">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange && onChange('');
              }}
              className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-[#30313D]"
              title="Clear selection"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180 text-[#6255F5]' : ''}`} />
          )}
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-[9990] min-w-[180px] rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] shadow-xl overflow-hidden"
        >
          {isSearchable && (
            <div className="p-2 border-b border-[#E5EAF2] dark:border-[#30313D]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setHighlightIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Filter..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#1D1E26] text-[#172B45] dark:text-[#F5F6FA] focus:outline-none focus:ring-1 focus:ring-[#6255F5]"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <div className="px-3.5 py-4 text-center text-xs text-[#64748B] dark:text-[#A1A4B3]">
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === String(value ?? '');
                const isHighlighted = idx === highlightIndex;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectValue(opt.value)}
                    onMouseEnter={() => setHighlightIndex(idx)}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-[#6255F5]/12 text-[#6255F5] dark:text-[#7185FF] font-semibold'
                        : isHighlighted
                        ? 'bg-[#F4F7FC] dark:bg-[#1D1E26] text-[#172B45] dark:text-[#F5F6FA]'
                        : 'text-[#172B45] dark:text-[#F5F6FA] hover:bg-[#F4F7FC] dark:hover:bg-[#1D1E26]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{opt.label}</div>
                      {opt.sublabel && (
                        <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3] truncate">{opt.sublabel}</div>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}
