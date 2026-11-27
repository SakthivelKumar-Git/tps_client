export const formatDate = (value, includeTime = false) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  if (includeTime) {
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatInputDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
};

export const exportToCsv = (filename, rows, columns) => {
  if (!rows || rows.length === 0) return;
  const headers = columns.map((c) => `"${String(c.label || c.key).replace(/"/g, '""')}"`).join(',');
  const lines = rows.map((row) =>
    columns
      .map((c) => {
        const raw = typeof c.exportValue === 'function' ? c.exportValue(row) : row[c.key];
        const str = raw === null || raw === undefined ? '' : String(raw);
        return `"${str.replace(/"/g, '""')}"`;
      })
      .join(',')
  );
  const csv = [headers, ...lines].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] placeholder-slate-400 dark:placeholder-[#A1A4B3] text-xs focus:outline-none focus:ring-2 focus:ring-[#6255F5]/40 dark:focus:ring-[#7185FF]/40 focus:border-[#6255F5] dark:focus:border-[#7185FF] transition-colors';

export const labelCls =
  'block text-[11px] font-semibold text-[#64748B] dark:text-[#A1A4B3] mb-1.5';

export const cardCls =
  'bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl shadow-crm-card dark:shadow-crm-dark transition-colors';
