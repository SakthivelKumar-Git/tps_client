import React, { useState } from 'react';
import { GripVertical, Plus, Trash2, ArrowUp, ArrowDown, Pencil, Check, X } from 'lucide-react';
import { inputCls, labelCls } from '../../utils/crmUtils';

export function FormField({ label, hint, error, required = false, children }) {
  return (
    <div className="space-y-1">
      {label && (
        <label className={labelCls}>
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{hint}</p>}
      {error && <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

export function FormToggle({ label, description, checked, onChange, disabled = false }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F8FAFC] dark:bg-[#20212C] px-4 py-3">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA]">{label}</div>
        {description && (
          <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] mt-0.5">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#6255F5] disabled:opacity-50 ${
          checked ? 'bg-[#6255F5]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

const PRESET_PAGES = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Brands', path: '/brands' },
  { label: 'Products', path: '/products' },
  { label: 'Projects', path: '/projects' },
  { label: 'Contact', path: '/contact' },
  { label: 'Admin Portal', path: '/admin/login' },
  { label: 'Employee Portal', path: '/employee/login' }
];

export function QuickLinksEditor({ value = [], onChange }) {
  const links = Array.isArray(value) ? value : [];
  const [editingIdx, setEditingIdx] = useState(null);
  const [draft, setDraft] = useState({ name: '', destination: '/', customUrl: '', isActive: true });
  const [adding, setAdding] = useState(false);
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState(null);

  const openAdd = () => {
    setEditingIdx(null);
    setDraft({ name: '', destination: '/services', customUrl: '', isActive: true });
    setAdding(true);
  };

  const openEdit = (idx) => {
    const item = links[idx];
    const isPreset = PRESET_PAGES.some((p) => p.path === item.path);
    setAdding(false);
    setEditingIdx(idx);
    setDraft({
      name: item.name || item.label || '',
      destination: isPreset ? item.path : '__custom__',
      customUrl: isPreset ? '' : item.path || '',
      isActive: item.isActive !== false
    });
  };

  const commitDraft = () => {
    const finalPath = draft.destination === '__custom__' ? draft.customUrl.trim() : draft.destination;
    if (!draft.name.trim() || !finalPath) return;
    const entry = {
      name: draft.name.trim(),
      path: finalPath,
      isActive: draft.isActive !== false
    };
    if (editingIdx !== null) {
      const next = links.map((l, i) => (i === editingIdx ? { ...l, ...entry } : l));
      onChange(next);
      setEditingIdx(null);
    } else {
      onChange([...links, { ...entry, order: links.length }]);
      setAdding(false);
    }
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next.map((item, i) => ({ ...item, order: i })));
  };

  const remove = (idx) => {
    onChange(links.filter((_, i) => i !== idx).map((item, i) => ({ ...item, order: i })));
    setConfirmDeleteIdx(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <div className={labelCls}>Footer Quick Links</div>
          <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
            Add, edit, reorder, or toggle visibility for navigation links shown in the website footer.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-3 py-1.5 rounded-lg bg-[#6255F5] hover:bg-[#5044d6] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Quick Link</span>
        </button>
      </div>

      {(adding || editingIdx !== null) && (
        <div className="p-4 rounded-xl border border-[#6255F5]/40 bg-[#F8FAFC] dark:bg-[#20212C] space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Link Name" required>
              <input
                type="text"
                className={inputCls}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Services"
              />
            </FormField>
            <FormField label="Page / Destination" required>
              <select
                className={inputCls}
                value={draft.destination}
                onChange={(e) => setDraft({ ...draft, destination: e.target.value })}
              >
                {PRESET_PAGES.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label} ({p.path})
                  </option>
                ))}
                <option value="__custom__">Custom URL / Path</option>
              </select>
            </FormField>
          </div>

          {draft.destination === '__custom__' && (
            <FormField label="Custom URL or Path" required>
              <input
                type="text"
                className={inputCls}
                value={draft.customUrl}
                onChange={(e) => setDraft({ ...draft, customUrl: e.target.value })}
                placeholder="e.g. /services or https://example.com"
              />
            </FormField>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B45] dark:text-[#F5F6FA] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
              />
              <span>Active (visible in footer)</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setEditingIdx(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                type="button"
                onClick={commitDraft}
                className="px-3 py-1.5 rounded-lg bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> {editingIdx !== null ? 'Update Link' : 'Add Link'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="divide-y divide-[#E5EAF2] dark:divide-[#30313D] rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1A1B24] overflow-hidden">
        {links.length === 0 ? (
          <div className="p-4 text-xs text-center text-[#64748B] dark:text-[#A1A4B3]">
            No quick links added yet. Click &quot;Add Quick Link&quot; to create one.
          </div>
        ) : (
          links.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 h-5 rounded-md bg-[#F4F7FC] dark:bg-[#242530] text-[10px] font-bold flex items-center justify-center text-[#64748B]">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-[#172B45] dark:text-[#F5F6FA] truncate">
                    {item.name || item.label}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] truncate">{item.path}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    item.isActive === false
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  }`}
                >
                  {item.isActive === false ? 'Hidden' : 'Active'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  title="Move Up"
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530] disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === links.length - 1}
                  title="Move Down"
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530] disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(idx)}
                  title="Edit"
                  className="p-1.5 rounded-lg text-[#6255F5] hover:bg-[#6255F5]/10"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {confirmDeleteIdx === idx ? (
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-semibold"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteIdx(idx)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function ReorderableSectionsEditor({ label, hint, items = [], onChange, showToggle = true }) {
  const [dragIdx, setDragIdx] = useState(null);

  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next.map((item, i) => ({ ...item, order: i })));
  };

  const toggleVisible = (idx) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, visible: item.visible === false } : item)));
  };

  return (
    <div className="space-y-2.5">
      <div>
        <div className={labelCls}>{label}</div>
        {hint && <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{hint}</p>}
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={item.key}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIdx !== null) move(dragIdx, idx);
              setDragIdx(null);
            }}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1A1B24] px-3.5 py-2.5 text-xs cursor-move hover:border-[#6255F5]/50 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="w-5 h-5 rounded-md bg-[#F4F7FC] dark:bg-[#242530] text-[10px] font-bold flex items-center justify-center text-[#64748B]">
                {idx + 1}
              </span>
              <span className="font-semibold text-[#172B45] dark:text-[#F5F6FA] truncate">
                {item.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {showToggle && (
                <button
                  type="button"
                  onClick={() => toggleVisible(idx)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                    item.visible === false
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  }`}
                >
                  {item.visible === false ? 'Hidden' : 'Visible'}
                </button>
              )}
              <button
                type="button"
                onClick={() => move(idx, idx - 1)}
                disabled={idx === 0}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530] disabled:opacity-30"
                title="Move Up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, idx + 1)}
                disabled={idx === items.length - 1}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530] disabled:opacity-30"
                title="Move Down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DynamicStringListEditor({ label, hint, items = [], onChange, placeholder = 'Add item...' }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const val = draft.trim();
    if (!val) return;
    onChange([...items, val]);
    setDraft('');
  };

  return (
    <div className="space-y-2.5">
      <div>
        <div className={labelCls}>{label}</div>
        {hint && <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">{hint}</p>}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          className={inputCls}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={add}
          className="px-3.5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] text-xs font-medium text-[#172B45] dark:text-[#F5F6FA]"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-rose-500"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
