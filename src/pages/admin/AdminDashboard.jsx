import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  Users,
  ClipboardList,
  Sparkles,
  Wrench,
  Clock,
  CalendarCheck,
  CheckCircle2,
  BellRing,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CustomSelect from '../../components/admin/CustomSelect';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import StatusBadge from '../../components/admin/StatusBadge';
import { formatDate } from '../../utils/crmUtils';

const CHART_PALETTE = ['#9E1B42', '#E15B64', '#E8825B', '#D4A373', '#10B981', '#8B5CF6', '#38BDF8'];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [range, setRange] = useState('year');
  const [customDates, setCustomDates] = useState({ startDate: '', endDate: '' });
  const [summary, setSummary] = useState(null);
  const [leadsAnalytics, setLeadsAnalytics] = useState(null);
  const [servicesAnalytics, setServicesAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const params =
        range === 'custom'
          ? { range: 'custom', startDate: customDates.startDate, endDate: customDates.endDate }
          : { range };
      const [sum, leadData, srvData] = await Promise.all([
        api.getDashboardSummary(params),
        api.getDashboardLeads(params),
        api.getDashboardServices(params)
      ]);
      setSummary(sum);
      setLeadsAnalytics(leadData);
      setServicesAnalytics(srvData);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range === 'custom' && (!customDates.startDate || !customDates.endDate)) return;
    loadDashboard();
  }, [range, customDates.startDate, customDates.endDate]);

  const kpis = summary?.kpis || {};
  const kpiCards = [
    {
      title: 'Total Leads',
      value: kpis.totalLeads?.count ?? 0,
      change: kpis.totalLeads?.change,
      icon: ClipboardList,
      link: '/admin/leads',
      featured: true
    },
    {
      title: 'New Leads',
      value: kpis.newLeads?.count ?? 0,
      change: kpis.newLeads?.change,
      icon: Sparkles,
      link: '/admin/leads?status=New'
    },
    {
      title: 'Total Customers',
      value: kpis.totalCustomers?.count ?? 0,
      change: kpis.totalCustomers?.change,
      icon: Users,
      link: '/admin/customers'
    },
    {
      title: 'Total Service Enquiries',
      value: kpis.totalServiceEnquiries?.count ?? 0,
      change: kpis.totalServiceEnquiries?.change,
      icon: Wrench,
      link: '/admin/service-enquiries'
    },
    {
      title: 'Pending Service Enquiries',
      value: kpis.pendingServiceEnquiries?.count ?? 0,
      change: kpis.pendingServiceEnquiries?.change,
      icon: Clock,
      link: '/admin/service-enquiries?status=Pending Review'
    },
    {
      title: 'Confirmed Bookings',
      value: kpis.confirmedBookings?.count ?? 0,
      change: kpis.confirmedBookings?.change,
      icon: CalendarCheck,
      link: '/admin/service-bookings'
    },
    {
      title: 'Completed Services',
      value: kpis.completedServices?.count ?? 0,
      change: kpis.completedServices?.change,
      icon: CheckCircle2,
      link: '/admin/service-details'
    },
    {
      title: 'Upcoming Follow-ups',
      value: kpis.upcomingFollowUps?.count ?? 0,
      change: kpis.upcomingFollowUps?.change,
      icon: BellRing,
      link: '/admin/followups'
    }
  ];

  const axisColor = isDark ? '#A1A4B3' : '#64748B';
  const gridColor = isDark ? '#30313D' : '#E5EAF2';
  const tooltipStyle = {
    backgroundColor: isDark ? '#242530' : '#FFFFFF',
    borderColor: isDark ? '#30313D' : '#E5EAF2',
    borderRadius: '12px',
    color: isDark ? '#F5F6FA' : '#172B45',
    fontSize: '12px'
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header & Date Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#172B45] dark:text-[#F5F6FA]">
              {getGreeting()}, {user?.name || 'Admin'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#A1A4B3] mt-1">
            Here is your TRUE POWER SOLUTIONS business overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect
            size="sm"
            searchable={false}
            value={range}
            onChange={(val) => setRange(val)}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'This Week' },
              { value: 'month', label: 'This Month' },
              { value: 'lastMonth', label: 'Last Month' },
              { value: 'year', label: 'This Year' },
              { value: 'custom', label: 'Custom Range' }
            ]}
            className="min-w-[140px]"
            ariaLabel="Dashboard date range"
          />

          {range === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customDates.startDate}
                onChange={(e) => setCustomDates((d) => ({ ...d, startDate: e.target.value }))}
                className="px-2.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs"
              />
              <span className="text-xs text-[#64748B]">to</span>
              <input
                type="date"
                value={customDates.endDate}
                onChange={(e) => setCustomDates((d) => ({ ...d, endDate: e.target.value }))}
                className="px-2.5 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-xs"
              />
            </div>
          )}

          <button
            type="button"
            onClick={loadDashboard}
            className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5] dark:hover:text-[#7185FF] transition-colors"
            title="Refresh Dashboard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 8 Dynamic KPI Cards */}
      {loading && !summary ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Loading dashboard metrics">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3 w-24 rounded tps-shimmer" />
                <div className="h-8 w-8 rounded-xl tps-shimmer" />
              </div>
              <div className="h-7 w-20 rounded-lg tps-shimmer" />
              <div className="h-2.5 w-28 rounded tps-shimmer" />
            </div>
          ))}
        </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          const hasChange = card.change !== null && card.change !== undefined;
          const isPositive = hasChange && card.change >= 0;

          return (
            <motion.button
              key={card.title}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.24) }}
              onClick={() => navigate(card.link)}
              className={`group text-start p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
                card.featured
                  ? 'bg-gradient-to-br from-[#8C1D40] via-[#A6244C] to-[#C83B5E] border-transparent text-white shadow-[0_12px_32px_rgba(158,27,66,0.35)]'
                  : 'bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border-[#E5EAF2] dark:border-white/[0.08] shadow-crm-card dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] hover:border-[#9E1B42]/40 dark:hover:border-[#E15B64]/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      card.featured
                        ? 'bg-white/15 text-white'
                        : 'bg-[#F4F7FC] dark:bg-white/[0.06] text-[#9E1B42] dark:text-[#E15B64]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      card.featured ? 'text-white/90' : 'text-[#64748B] dark:text-[#A1A4B3]'
                    }`}
                  >
                    {card.title}
                  </span>
                </div>

                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    card.featured
                      ? 'bg-white text-[#082B55]'
                      : 'bg-[#F4F7FC] dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA]'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <span
                  className={`font-heading font-bold text-3xl ${
                    card.featured ? 'text-white' : 'text-[#172B45] dark:text-[#F5F6FA]'
                  }`}
                >
                  {loading && !summary ? '—' : card.value}
                </span>

                {hasChange ? (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      card.featured
                        ? 'bg-white/20 text-white'
                        : isPositive
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300'
                    }`}
                  >
                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {isPositive ? `+${card.change}%` : `${card.change}%`}
                  </span>
                ) : (
                  <span
                    className={`text-[11px] font-medium ${
                      card.featured ? 'text-white/75' : 'text-[#64748B] dark:text-[#A1A4B3]'
                    }`}
                  >
                    Live count
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
      )}

      {/* 6 Recharts Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Monthly Lead Overview - Bar Chart */}
        <div className="crm-card lg:col-span-7 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
                Monthly Lead Overview
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
                New vs converted sales enquiries by month
              </p>
            </div>
            <Link to="/admin/leads" className="text-xs font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline">
              View Leads
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadsAnalytics?.monthly || []}>
                <defs>
                  <linearGradient id="tpsBurgundyBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E15B64" />
                    <stop offset="100%" stopColor="#8C1D40" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="leads" name="Total Leads" fill="url(#tpsBurgundyBar)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Service Status - Donut Chart */}
        <div className="crm-card lg:col-span-5 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
                Service Status Breakdown
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
                Live distribution across service stages
              </p>
            </div>
            <Link to="/admin/service-enquiries" className="text-xs font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline">
              Enquiries
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={servicesAnalytics?.statusBreakdown || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {(servicesAnalytics?.statusBreakdown || []).map((_, idx) => (
                    <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Service Enquiries - Line Chart */}
        <div className="lg:col-span-6 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Service Enquiries Trend
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
              Incoming service demand over time
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={servicesAnalytics?.enquiriesTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="enquiries"
                  name="Service Enquiries"
                  stroke="#0757C8"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#FF8A24' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Brand-wise Enquiries - Bar Chart */}
        <div className="lg:col-span-6 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Brand-wise Service Enquiries
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
              Equipment brands serviced across Salem
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={servicesAnalytics?.brandWise || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="brand" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Enquiries" fill="#FF8A24" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Monthly Service Bookings - Area Chart */}
        <div className="lg:col-span-6 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Monthly Service Bookings
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
              Scheduled vs completed technician appointments
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={servicesAnalytics?.bookingsMonthly || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  name="Bookings"
                  stroke="#6255F5"
                  fill="#6255F5"
                  fillOpacity={0.22}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Lead Conversion Funnel */}
        <div className="lg:col-span-6 bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Lead Conversion Pipeline
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#A1A4B3]">
              Stage-by-stage lead progression
            </p>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadsAnalytics?.funnel || []} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" stroke={axisColor} fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="stage" stroke={axisColor} fontSize={11} width={100} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Leads" fill={isDark ? '#7185FF' : '#0757C8'} radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3 Operational Dashboard Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Recent Leads */}
        <div className="bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Recent Leads
            </h3>
            <Link to="/admin/leads" className="text-xs font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline">
              View All &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-bold uppercase text-[#64748B] dark:text-[#A1A4B3]">
                  <th className="py-2.5 pr-3">Lead ID</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Phone</th>
                  <th className="py-2.5 pr-3">Interested Product</th>
                  <th className="py-2.5 pr-3">Assigned</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {(summary?.recentLeads || []).map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => navigate(`/admin/leads/${l.id}`)}
                    className="hover:bg-[#F4F7FC] dark:hover:bg-[#242530] cursor-pointer"
                  >
                    <td className="py-3 pr-3 font-semibold text-[#6255F5] dark:text-[#7185FF] whitespace-nowrap">
                      {l.leadId}
                    </td>
                    <td className="py-3 pr-3 font-semibold">{l.customerName}</td>
                    <td className="py-3 pr-3 text-[#64748B] dark:text-[#A1A4B3] whitespace-nowrap">{l.phone}</td>
                    <td className="py-3 pr-3 truncate max-w-[160px]">{l.product || l.category}</td>
                    <td className="py-3 pr-3 text-[#64748B] dark:text-[#A1A4B3]">{l.assignedEmployeeName || 'Unassigned'}</td>
                    <td className="py-3"><StatusBadge status={l.status} /></td>
                  </tr>
                ))}
                {(summary?.recentLeads || []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#64748B] dark:text-[#A1A4B3]">
                      No recent leads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Service Enquiries */}
        <div className="bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
              Recent Service Enquiries
            </h3>
            <Link to="/admin/service-enquiries" className="text-xs font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline">
              View All &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-bold uppercase text-[#64748B] dark:text-[#A1A4B3]">
                  <th className="py-2.5 pr-3">Enquiry ID</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Brand</th>
                  <th className="py-2.5 pr-3">Service Type</th>
                  <th className="py-2.5 pr-3">Requested</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                {(summary?.recentServiceEnquiries || []).map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/admin/service-enquiries?id=${s.id}`)}
                    className="hover:bg-[#F4F7FC] dark:hover:bg-[#242530] cursor-pointer"
                  >
                    <td className="py-3 pr-3 font-semibold text-[#0757C8] dark:text-[#7185FF] whitespace-nowrap">
                      {s.enquiryId}
                    </td>
                    <td className="py-3 pr-3 font-semibold">{s.customerName}</td>
                    <td className="py-3 pr-3">{s.brand || '—'}</td>
                    <td className="py-3 pr-3 truncate max-w-[160px]">{s.serviceType}</td>
                    <td className="py-3 pr-3 text-[#64748B] dark:text-[#A1A4B3] whitespace-nowrap">
                      {formatDate(s.preferredDate || s.createdAt)}
                    </td>
                    <td className="py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
                {(summary?.recentServiceEnquiries || []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#64748B] dark:text-[#A1A4B3]">
                      No service enquiries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upcoming Follow-ups Table */}
      <div className="bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md border border-[#E5EAF2] dark:border-white/[0.08] rounded-2xl p-5 shadow-crm-card dark:shadow-crm-dark">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">
            Upcoming Follow-ups
          </h3>
          <Link to="/admin/followups" className="text-xs font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline">
            View All &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5EAF2] dark:border-[#30313D] text-[10px] font-bold uppercase text-[#64748B] dark:text-[#A1A4B3]">
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Follow-up Date</th>
                <th className="py-2.5 pr-4">Assigned Employee</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
              {(summary?.upcomingFollowUps || []).map((f) => (
                <tr key={f.id} className="hover:bg-[#F4F7FC] dark:hover:bg-[#242530]">
                  <td className="py-3 pr-4 font-semibold">{f.customerName}</td>
                  <td className="py-3 pr-4 text-[#64748B] dark:text-[#A1A4B3]">{f.phone || '—'}</td>
                  <td className="py-3 pr-4">{f.category}</td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {formatDate(f.followUpDate)} · {f.followUpTime}
                  </td>
                  <td className="py-3 pr-4">{f.assignedEmployeeName || 'Unassigned'}</td>
                  <td className="py-3"><StatusBadge status={f.status} /></td>
                </tr>
              ))}
              {(summary?.upcomingFollowUps || []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#64748B] dark:text-[#A1A4B3]">
                    No upcoming follow-ups scheduled.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
