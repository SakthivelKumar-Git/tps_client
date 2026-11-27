import React, { useState, useEffect } from 'react';
import { Printer, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../../components/admin/StatusBadge';
import { formatDate, formatCurrency, exportToCsv, cardCls } from '../../utils/crmUtils';

const COLORS = ['#6255F5', '#0757C8', '#FF8A24', '#10B981', '#00D2FF', '#EC4899'];

export default function ReportsPage({ reportType = 'leads' }) {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dates, setDates] = useState({ startDate: '', endDate: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getReport(reportType, dates);
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [reportType, dates.startDate, dates.endDate]);

  const titles = {
    leads: 'Lead Conversion & Source Reports',
    services: 'Service Completion & Technician Performance Reports',
    customers: 'Customer Base & Revenue Reports',
    revenue: 'Service & AMC Revenue Reports',
    'upcoming-followups': 'Upcoming Follow-ups Report (Active Pipeline)'
  };

  const axisColor = isDark ? '#A1A4B3' : '#64748B';
  const gridColor = isDark ? '#30313D' : '#E5EAF2';
  const tooltipStyle = {
    backgroundColor: isDark ? '#242530' : '#FFFFFF',
    borderColor: isDark ? '#30313D' : '#E5EAF2',
    borderRadius: '12px',
    fontSize: '12px'
  };

  const summaryEntries = Object.entries(data?.summary || {}).map(([k, v]) => ({
    label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    value: k.toLowerCase().includes('value') || k.toLowerCase().includes('revenue') || k.toLowerCase().includes('combined') || k.toLowerCase().includes('payment')
      ? formatCurrency(v)
      : k.toLowerCase().includes('rate')
        ? `${v}%`
        : v
  }));

  const chartSeries =
    data?.byStatus ||
    data?.byBrand ||
    data?.byType ||
    data?.monthly ||
    [];

  const records = data?.records || [];

  const handleExport = () => {
    if (!records.length) return;
    const keys = Object.keys(records[0]).filter((k) => typeof records[0][k] !== 'object').slice(0, 8);
    exportToCsv(
      `tps-${reportType}-report`,
      records,
      keys.map((k) => ({ key: k, label: k }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl">{titles[reportType] || 'Business Report'}</h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
            Live analytics calculated directly from MongoDB CRM collections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <input
            type="date"
            value={dates.startDate}
            onChange={(e) => setDates((d) => ({ ...d, startDate: e.target.value }))}
            className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs"
          />
          <span className="text-xs text-[#64748B]">to</span>
          <input
            type="date"
            value={dates.endDate}
            onChange={(e) => setDates((d) => ({ ...d, endDate: e.target.value }))}
            className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs"
          />
          <button
            type="button"
            onClick={handleExport}
            disabled={!records.length}
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-[#6255F5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryEntries.map((s) => (
          <div key={s.label} className={`${cardCls} p-4`}>
            <div className="text-xs text-[#64748B] dark:text-[#A1A4B3]">{s.label}</div>
            <div className="font-heading font-bold text-2xl mt-1">{loading ? '—' : s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${cardCls} p-5`}>
          <h3 className="font-heading font-bold text-base mb-4">Distribution Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey={reportType === 'revenue' ? 'month' : 'name'} stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey={reportType === 'revenue' ? 'total' : 'value'} fill="#6255F5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${cardCls} p-5`}>
          <h3 className="font-heading font-bold text-base mb-4">
            {reportType === 'services' ? 'Technician Performance' : 'Proportional Share'}
          </h3>
          {reportType === 'services' ? (
            <div className="space-y-2.5 text-xs">
              {(data?.technicianPerformance || []).map((t) => (
                <div key={t.technician} className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#242530] flex items-center justify-between">
                  <div>
                    <div className="font-bold">{t.technician}</div>
                    <div className="text-[#64748B]">{t.completed} completed service(s)</div>
                  </div>
                  <div className="font-heading font-bold text-sm text-[#6255F5]">{formatCurrency(t.revenue)}</div>
                </div>
              ))}
              {(data?.technicianPerformance || []).length === 0 && (
                <p className="text-xs text-[#64748B]">No completed service records yet.</p>
              )}
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartSeries}
                    dataKey={reportType === 'revenue' ? 'total' : 'value'}
                    nameKey={reportType === 'revenue' ? 'month' : 'name'}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                  >
                    {chartSeries.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Report Table */}
      <div className={`${cardCls} p-5`}>
        <h3 className="font-heading font-bold text-base mb-3">Detailed Records ({records.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[10px] uppercase text-[#64748B]">
                <th className="py-2.5 pr-4">Ref / ID</th>
                <th className="py-2.5 pr-4">Name / Customer</th>
                <th className="py-2.5 pr-4">Category / Brand</th>
                <th className="py-2.5 pr-4">Amount / Value</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
              {records.slice(0, 50).map((r, i) => (
                <tr key={r.id || i}>
                  <td className="py-3 pr-4 font-bold text-[#6255F5]">
                    {r.followUpId || r.leadId || r.enquiryId || r.serviceId || r.customerId}
                  </td>
                  <td className="py-3 pr-4 font-semibold">{r.customerName || r.name}</td>
                  <td className="py-3 pr-4">
                    {reportType === 'upcoming-followups'
                      ? `${r.productCategory || '—'}${r.productSubcategory ? ` / ${r.productSubcategory}` : ''}${r.product ? ` · ${r.product}` : ''}`
                      : r.brand || r.customerType || '—'}
                  </td>
                  <td className="py-3 pr-4 font-semibold">
                    {reportType === 'upcoming-followups'
                      ? r.contactPerson || r.phone || '—'
                      : formatCurrency(r.totalCharges ?? r.totalSpend ?? r.estimatedValue ?? 0)}
                  </td>
                  <td className="py-3 pr-4">{formatDate(r.followUpDate || r.serviceDate || r.createdAt)}</td>
                  <td className="py-3"><StatusBadge status={r.leadStatus || r.status || r.paymentStatus || 'Active'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
