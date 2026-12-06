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
  'w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF2] dark:border-white/[0.09] bg-white dark:bg-[#1E1E29]/90 text-[#172B45] dark:text-[#F5F6FA] placeholder-slate-400 dark:placeholder-[#A1A4B3] text-xs focus:outline-none focus:ring-2 focus:ring-[#9E1B42]/35 dark:focus:ring-[#E15B64]/40 focus:border-[#9E1B42] dark:focus:border-[#E15B64] transition-colors';

export const labelCls =
  'block text-[11px] font-semibold text-[#64748B] dark:text-[#A1A4B3] mb-1.5';

export const cardCls =
  'bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl shadow-crm-card dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] transition-colors';

const FREQUENCY_MONTHS = {
  Monthly: 1,
  Quarterly: 3,
  'Half-Yearly': 6,
  Annual: 12,
  Yearly: 12
};

export const getIstTodayKey = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());

const addMonthsKey = (dateKey, months) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + months, d)).toISOString().slice(0, 10);
};

export const calculateNextMaintenanceDate = ({
  startDate,
  endDate,
  serviceFrequency = 'Quarterly'
} = {}) => {
  const startKey = formatInputDate(startDate);
  const endKey = formatInputDate(endDate);
  const todayKey = getIstTodayKey();
  if (!startKey || !endKey || endKey < todayKey || endKey < startKey) return '';

  const stepMonths = FREQUENCY_MONTHS[serviceFrequency] || 3;
  for (let i = 1; i <= 60; i += 1) {
    const candidate = addMonthsKey(startKey, stepMonths * i);
    if (candidate > endKey) break;
    if (candidate > todayKey && candidate >= startKey) return candidate;
  }
  return endKey > todayKey && endKey >= startKey ? endKey : '';
};

export const validateNextMaintenanceDate = ({
  nextMaintenanceDate,
  startDate,
  endDate
} = {}) => {
  if (!nextMaintenanceDate) return '';
  const nextKey = formatInputDate(nextMaintenanceDate);
  const startKey = formatInputDate(startDate);
  const endKey = formatInputDate(endDate);
  const todayKey = getIstTodayKey();

  if (!nextKey) return 'Invalid Next Maintenance Date.';
  if (!startKey || !endKey) return 'AMC Start Date and End Date are required.';
  if (endKey < todayKey) return 'Cannot schedule maintenance for an expired AMC contract.';
  if (nextKey < todayKey) return 'Next Maintenance Date cannot be earlier than today.';
  if (nextKey < startKey || nextKey > endKey) {
    return `Next Maintenance Date must be within the AMC contract period (${startKey} to ${endKey}).`;
  }
  return '';
};
