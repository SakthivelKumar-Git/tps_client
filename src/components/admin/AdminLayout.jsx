import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from './FeedbackModals';
import ErrorBoundary from '../ErrorBoundary';
import { GlobalLoader } from '../common/Loaders';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Briefcase,
  Building2,
  ClipboardList,
  CalendarCheck,
  Wrench,
  History,
  BellRing,
  Clock,
  ShieldAlert,
  FileWarning,
  Tags,
  Package,
  Layers,
  Grid,
  Settings2,
  MapPin,
  BarChart3,
  PieChart,
  TrendingUp,
  UserCog,
  Shield,
  Sliders,
  UserCircle,
  Search,
  Sun,
  Moon,
  Bell,
  LogOut,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ExternalLink,
  CheckCheck,
  IndianRupee,
  Wallet,
  Receipt,
  Server,
  SlidersHorizontal,
  Smartphone,
  Zap,
  Monitor,
  RotateCcw,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth, canAccessAdminPortal } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCrmCache } from '../../context/CrmCacheContext';
import { api } from '../../services/api';
import { formatDate } from '../../utils/crmUtils';
import { handleNotificationNavigation } from '../../utils/notificationNav';
import { registerNotificationWorker, showOsNotification } from '../../utils/pushNotifications';

const WORKSPACES = [
  {
    id: 'hr',
    label: 'HR Dashboard',
    shortLabel: 'HR',
    subtitle: 'Employees, attendance, leave',
    icon: UserCheck,
    defaultPath: '/admin/hr/attendance',
    routePrefixes: ['/admin/hr', '/admin/employees'],
    groups: [
      {
        id: 'hr-core',
        label: 'HR & ATTENDANCE',
        items: [
          { label: 'HR Overview', path: '/admin/hr/attendance', icon: LayoutDashboard, perms: ['employees.view', 'employees.viewTeam', 'attendance.viewAll', 'attendance.viewTeam', 'attendance.viewOwn'] },
          { label: 'Employees', path: '/admin/employees', icon: UserCheck, perms: ['employees.view', 'employees.viewTeam'] },
          { label: 'Leave Management', path: '/admin/hr/leaves', icon: CalendarCheck, perms: ['employees.view', 'employees.viewTeam', 'attendance.viewAll', 'attendance.viewTeam', 'attendance.viewOwn'] },
          { label: 'Holiday Management', path: '/admin/hr/holidays', icon: Clock, perms: ['employees.view', 'attendance.viewAll', 'settings.manage'] },
          { label: 'Shift Management', path: '/admin/hr/shifts', icon: Settings2, perms: ['employees.view', 'attendance.viewAll', 'settings.manage'] },
          { label: 'Corrections & Approvals', path: '/admin/hr/corrections', icon: CheckCheck, perms: ['employees.view', 'attendance.viewAll', 'attendance.viewTeam'] }
        ]
      }
    ]
  },
  {
    id: 'service',
    label: 'Service Dashboard',
    shortLabel: 'Service',
    subtitle: 'Enquiries, bookings, technicians',
    icon: Wrench,
    defaultPath: '/admin/service-enquiries',
    routePrefixes: ['/admin/service-', '/admin/warranty-report', '/admin/amc-expired-report', '/admin/reports/services'],
    groups: [
      {
        id: 'service-ops',
        label: 'SERVICE OPERATIONS',
        items: [
          { label: 'Service Overview', path: '/admin/dashboard', icon: LayoutDashboard, perms: ['services.viewAll', 'services.viewAssigned'] },
          { label: 'Service Enquiries', path: '/admin/service-enquiries', icon: Wrench, badgeKey: 'newServiceEnquiries', perms: ['services.viewAll', 'services.viewAssigned'] },
          { label: 'Service Bookings', path: '/admin/service-bookings', icon: CalendarCheck, perms: ['services.viewAll', 'services.viewAssigned'] },
          { label: 'Service Details', path: '/admin/service-details', icon: Briefcase, perms: ['services.viewAll', 'services.viewAssigned'] },
          { label: 'Service History', path: '/admin/service-history', icon: History, perms: ['services.viewAll', 'services.viewAssigned'] },
          { label: 'Warranty Report', path: '/admin/warranty-report', icon: ShieldAlert, perms: ['master.view'] },
          { label: 'AMC Management', path: '/admin/amc-expired-report', icon: FileWarning, perms: ['master.view'] },
          { label: 'Service Reports', path: '/admin/reports/services', icon: BarChart3, perms: ['reports.viewBusiness', 'reports.viewTeam'] }
        ]
      }
    ]
  },
  {
    id: 'sales',
    label: 'Sales Dashboard',
    shortLabel: 'Sales',
    subtitle: 'Leads, customers, follow-ups',
    icon: ClipboardList,
    defaultPath: '/admin/dashboard',
    routePrefixes: ['/admin/leads', '/admin/lead-status-report', '/admin/customers', '/admin/dealers', '/admin/followups', '/admin/followup-history', '/admin/reports/leads', '/admin/reports/customers', '/admin/reports/upcoming-followups'],
    groups: [
      {
        id: 'sales-ops',
        label: 'SALES & CLIENTS',
        items: [
          { label: 'Sales Overview', path: '/admin/dashboard', icon: LayoutDashboard, perms: ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn'] },
          { label: 'All Leads', path: '/admin/leads', icon: ClipboardList, perms: ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn'] },
          { label: 'Lead Status Report', path: '/admin/lead-status-report', icon: PieChart, perms: ['reports.viewBusiness', 'reports.viewTeam'] },
          { label: 'Customers', path: '/admin/customers', icon: Users, perms: ['customers.viewAll', 'customers.viewAssigned'] },
          { label: 'Dealers', path: '/admin/dealers', icon: Building2, perms: ['dealers.view'] },
          { label: 'Upcoming Follow-ups', path: '/admin/followups', icon: BellRing, perms: ['followups.viewAll', 'followups.viewOwn'] },
          { label: 'Follow-up History', path: '/admin/followup-history', icon: Clock, perms: ['followups.viewAll', 'followups.viewOwn'] },
          { label: 'Lead Reports', path: '/admin/reports/leads', icon: BarChart3, perms: ['reports.viewBusiness', 'reports.viewTeam'] },
          { label: 'Customer Reports', path: '/admin/reports/customers', icon: Users, perms: ['reports.viewBusiness'] }
        ]
      }
    ]
  },
  {
    id: 'accounts',
    label: 'Accounts Dashboard',
    shortLabel: 'Accounts',
    subtitle: 'Expenses, revenue, finance',
    icon: IndianRupee,
    defaultPath: '/admin/accountant',
    routePrefixes: ['/admin/accountant', '/admin/expenses', '/admin/payroll', '/admin/reports/revenue'],
    groups: [
      {
        id: 'accounts-ops',
        label: 'FINANCE & ACCOUNTS',
        items: [
          { label: 'Accounts Overview', path: '/admin/accountant', icon: IndianRupee, perms: ['financials.view', 'reports.viewFinancial'] },
          { label: 'Expense Tracker', path: '/admin/expenses', icon: Receipt, perms: ['expenses.viewAll', 'expenses.viewTeam', 'expenses.approve', 'expenses.manage', 'expenses.viewOwn'] },
          { label: 'Payroll & Payslips', path: '/admin/payroll', icon: Wallet, perms: ['payroll.viewAll', 'payroll.manage', 'payslips.generate'] },
          { label: 'Revenue Reports', path: '/admin/reports/revenue', icon: TrendingUp, perms: ['reports.viewBusiness', 'reports.viewFinancial'] }
        ]
      }
    ]
  },
  {
    id: 'website-control',
    label: 'Website Control',
    shortLabel: 'Website Control',
    subtitle: 'Master data, CMS, administration',
    icon: Sliders,
    defaultPath: '/admin/website/profile',
    routePrefixes: [
      '/admin/public-services',
      '/admin/brands',
      '/admin/products',
      '/admin/product-categories',
      '/admin/subcategories',
      '/admin/service-categories',
      '/admin/service-types',
      '/admin/service-areas',
      '/admin/website',
      '/admin/reports/upcoming-followups',
      '/admin/users',
      '/admin/roles',
      '/admin/permissions',
      '/admin/system-health',
      '/admin/settings'
    ],
    groups: [
      {
        id: 'master',
        label: 'MASTER DATA',
        items: [
          { label: 'Public Website Services', path: '/admin/public-services', icon: Wrench, perms: ['website.manage'] },
          { label: 'Brands', path: '/admin/brands', icon: Tags, perms: ['website.manage'] },
          { label: 'Products', path: '/admin/products', icon: Package, perms: ['master.create', 'master.edit'] },
          { label: 'Product Categories', path: '/admin/product-categories', icon: Layers, perms: ['master.create', 'master.edit'] },
          { label: 'Subcategories', path: '/admin/subcategories', icon: Layers, perms: ['master.create', 'master.edit'] },
          { label: 'Service Categories', path: '/admin/service-categories', icon: Grid, perms: ['website.manage'] },
          { label: 'Service Types', path: '/admin/service-types', icon: Settings2, perms: ['master.create', 'master.edit'] },
          { label: 'Service Areas', path: '/admin/service-areas', icon: MapPin, perms: ['master.create', 'master.edit'] }
        ]
      },
      {
        id: 'website',
        label: 'WEBSITE MANAGEMENT',
        items: [
          { label: 'Company Profile', path: '/admin/website/profile', icon: Building2, perms: ['website.manage'] },
          { label: 'Contact Information', path: '/admin/website/contact', icon: Smartphone, perms: ['website.manage'] },
          { label: 'Footer Management', path: '/admin/website/footer', icon: Layers, perms: ['website.manage'] },
          { label: 'Homepage Sections', path: '/admin/website/homepage', icon: LayoutDashboard, perms: ['website.manage'] },
          { label: 'Social Media Links', path: '/admin/website/social', icon: ExternalLink, perms: ['website.manage'] }
        ]
      },
      {
        id: 'settings',
        label: 'ADMINISTRATION',
        items: [
          { label: 'Upcoming Follow-ups Report', path: '/admin/reports/upcoming-followups', icon: BellRing, perms: ['reports.viewBusiness', 'reports.viewTeam'] },
          { label: 'Users & Access', path: '/admin/users', icon: UserCog, perms: ['users.view', 'permissions.manage'] },
          { label: 'Roles Matrix', path: '/admin/roles', icon: Shield, perms: ['permissions.manage', 'users.view'] },
          { label: 'Permissions Editor', path: '/admin/permissions', icon: SlidersHorizontal, perms: ['permissions.manage'] },
          { label: 'System Health & Audit', path: '/admin/system-health', icon: Server, perms: ['system.view', 'system.manage'] },
          { label: 'Company Settings', path: '/admin/settings/company', icon: Sliders, perms: ['settings.manage'] },
          { label: 'Profile Settings', path: '/admin/settings/profile', icon: UserCircle }
        ]
      }
    ]
  }
];

const NAV_GROUPS = WORKSPACES.flatMap((w) => w.groups);

const getBreadcrumbs = (pathname) => {
  const parts = pathname.replace('/admin/', '').split('/').filter(Boolean);
  if (parts.length === 0 || parts[0] === 'dashboard') {
    return [{ label: 'Dashboard', path: '/admin/dashboard' }, { label: 'Overview' }];
  }
  const formatSegment = (s) =>
    s
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  const crumbs = [{ label: 'CRM', path: '/admin/dashboard' }];
  let acc = '/admin';
  parts.forEach((p, idx) => {
    acc += `/${p}`;
    crumbs.push({
      label: /^[a-f\d]{24}$/i.test(p) ? 'Details' : formatSegment(p),
      path: idx < parts.length - 1 ? acc : null
    });
  });
  return crumbs;
};

export default function AdminLayout({ children }) {
  const { user, logout, isAuthenticated, loading: authLoading, hasAnyPermission } = useAuth();
  const { isDark, toggleTheme, prefs, saveStatus, saveError, updatePreference, resetPreferences, flushSave } = useTheme();
  const toast = useToast();
  const crmCache = useCrmCache();
  const location = useLocation();
  const navigate = useNavigate();

  const collapsed = prefs?.navigation === 'collapsed';
  const setCollapsed = (updater) => {
    const nextVal = typeof updater === 'function' ? updater(collapsed) : updater;
    updatePreference('navigation', nextVal ? 'collapsed' : 'expanded');
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(NAV_GROUPS.map((g) => [g.id, true]))
  );
  const websiteAdmin = ['Admin', 'Super Admin'].includes(user?.role);

  const authorizedWorkspaces = useMemo(() => {
    return WORKSPACES.map((ws) => {
      const visibleGroups = ws.groups
        .map((g) => ({
          ...g,
          items: g.items.filter((item) => !item.perms || websiteAdmin || hasAnyPermission(...item.perms))
        }))
        .filter((g) => g.items.length > 0);
      return { ...ws, visibleGroups };
    }).filter((ws) => ws.visibleGroups.length > 0);
  }, [websiteAdmin, hasAnyPermission]);

  const workspaceStorageKey = `tps_active_workspace_${user?.id || 'guest'}`;
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() => {
    try {
      return localStorage.getItem(workspaceStorageKey) || 'sales';
    } catch {
      return 'sales';
    }
  });

  // Sync workspace when navigating directly to a workspace-owned route
  useEffect(() => {
    const matched = authorizedWorkspaces.find((ws) =>
      ws.routePrefixes.some((p) => location.pathname.startsWith(p))
    );
    if (matched && matched.id !== activeWorkspaceId) {
      setActiveWorkspaceId(matched.id);
      try {
        localStorage.setItem(workspaceStorageKey, matched.id);
      } catch {
        // ignore
      }
    } else if (
      authorizedWorkspaces.length > 0 &&
      !authorizedWorkspaces.some((ws) => ws.id === activeWorkspaceId)
    ) {
      setActiveWorkspaceId(authorizedWorkspaces[0].id);
    }
  }, [location.pathname, authorizedWorkspaces, activeWorkspaceId, workspaceStorageKey]);

  const handleSelectWorkspace = (ws) => {
    setActiveWorkspaceId(ws.id);
    try {
      localStorage.setItem(workspaceStorageKey, ws.id);
    } catch {
      // ignore
    }
    if (ws.defaultPath && location.pathname !== ws.defaultPath) {
      navigate(ws.defaultPath);
    }
  };

  const activeWorkspace =
    authorizedWorkspaces.find((w) => w.id === activeWorkspaceId) || authorizedWorkspaces[0] || null;
  const [hoveredNavItem, setHoveredNavItem] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savingDone, setSavingDone] = useState(false);

  const navScrollRef = useRef(null);
  const sidebarScrollTopRef = useRef(0);

  // Notifications & Service badge polling
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [newServiceEnquiries, setNewServiceEnquiries] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showQuickAccess, setShowQuickAccess] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const quickAccessRef = useRef(null);

  // Global search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const canOpenAdminPortal = canAccessAdminPortal(user, hasAnyPermission);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login', { replace: true });
    } else if (!authLoading && isAuthenticated && user?.mustChangePassword) {
      navigate('/employee/change-password', { replace: true });
    } else if (!authLoading && isAuthenticated && !canOpenAdminPortal) {
      navigate('/employee/home', { replace: true });
    }
  }, [authLoading, isAuthenticated, user, canOpenAdminPortal, navigate]);

  useEffect(() => {
    setMobileOpen(false);
    setShowNotifications(false);
    setShowProfileMenu(false);
    setShowQuickAccess(false);
    setSearchOpen(false);
    setHoveredNavItem(null);
  }, [location.pathname]);

  // Preserve sidebar scroll position across route navigations and collapse/expand toggles
  useLayoutEffect(() => {
    if (navScrollRef.current && sidebarScrollTopRef.current > 0) {
      navScrollRef.current.scrollTop = sidebarScrollTopRef.current;
    }
  }, [location.pathname, collapsed]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
      if (quickAccessRef.current && !quickAccessRef.current.contains(e.target)) setShowQuickAccess(false);
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowQuickAccess(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const lastSeenNotifRef = useRef(null);

  useEffect(() => {
    registerNotificationWorker();
  }, []);

  const fetchBadgesAndNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const [notifRes, srvRes] = await Promise.all([
        api.getNotifications(),
        api.getServiceEnquiries({ status: 'New', limit: 1 })
      ]);
      const items = notifRes.data || [];
      const newestUnread = items.find((n) => !n.isRead);
      if (newestUnread && lastSeenNotifRef.current && newestUnread.id !== lastSeenNotifRef.current) {
        showOsNotification({ title: newestUnread.title, body: newestUnread.message, link: newestUnread.link });
      }
      if (items.length > 0) lastSeenNotifRef.current = items[0].id;
      setNotifications(items);
      setUnreadCount(notifRes.unreadCount || 0);
      setNewServiceEnquiries(srvRes?.pagination?.total || 0);
    } catch {
      // ignore transient polling error
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchBadgesAndNotifications();
    const timer = setInterval(fetchBadgesAndNotifications, 25000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.globalSearch(searchQuery.trim());
        setSearchResults(res || []);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleMarkNotificationRead = async (n) => {
    setShowNotifications(false);
    await handleNotificationNavigation(n, {
      pathname: location.pathname,
      navigate,
      hasAnyPermission,
      onMarkedRead: (id) => {
        setNotifications((prev) => prev.map((x) => ((x.id || x._id) === id ? { ...x, isRead: true } : x)));
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    });
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((x) => ({ ...x, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    crmCache?.clearAllCache?.();
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const QUICK_SHORTCUTS = useMemo(
    () =>
      [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, color: 'text-[#6255F5] bg-[#6255F5]/10', perms: ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn', 'services.viewAll', 'services.viewAssigned'] },
        { label: 'Leads', path: '/admin/leads', icon: ClipboardList, color: 'text-blue-600 bg-blue-500/10', perms: ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn'] },
        { label: 'Services', path: '/admin/service-enquiries', icon: Wrench, color: 'text-amber-600 bg-amber-500/10', perms: ['services.viewAll', 'services.viewAssigned'] },
        { label: 'Follow-ups', path: '/admin/followups', icon: BellRing, color: 'text-emerald-600 bg-emerald-500/10', perms: ['followups.viewAll', 'followups.viewOwn'] },
        { label: 'Customers', path: '/admin/customers', icon: Users, color: 'text-indigo-600 bg-indigo-500/10', perms: ['customers.viewAll', 'customers.viewAssigned'] },
        { label: 'Products', path: '/admin/products', icon: Package, color: 'text-rose-600 bg-rose-500/10', perms: ['master.view'] }
      ].filter((item) => !item.perms || hasAnyPermission(...item.perms)),
    [hasAnyPermission]
  );

  const toggleGroup = useCallback((id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const breadcrumbs = useMemo(() => getBreadcrumbs(location.pathname), [location.pathname]);
  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
    []
  );

  if (authLoading || !isAuthenticated) {
    return (
      <GlobalLoader
        variant="fullscreen"
        title="TPS HOME"
        subtitle="Powering Smarter Business Operations."
      />
    );
  }

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsedDesktop = collapsed && !isMobile;
    return (
      <div className="crm-sidebar flex flex-col h-full w-full overflow-hidden bg-[#140B11] dark:bg-[#0D0D13]/95 dark:backdrop-blur-xl text-white border-e border-white/[0.08] select-none">
        {/* Brand Header */}
        <div
          className={`shrink-0 border-b border-white/[0.08] ${
            isCollapsedDesktop
              ? 'px-2 py-3 flex flex-col items-center gap-2'
              : 'h-16 px-4 flex items-center justify-between gap-2'
          }`}
        >
          <Link
            to="/admin/dashboard"
            className={`flex items-center min-w-0 ${isCollapsedDesktop ? 'justify-center' : 'gap-2.5'}`}
          >
            {/* <div className="w-8 h-8 rounded-xl bg-white/95 border border-white/20 shadow-[0_0_16px_rgba(158,27,66,0.35)] flex items-center justify-center p-1 shrink-0">
              <img
                src="/assets/images/tps-logo.png"
                alt="True Power Solutions"
                className="w-full h-full object-contain"
              />
            </div> */}
            {!isCollapsedDesktop && (
              <div className="min-w-0">
                <div className="font-heading font-bold text-sm tracking-wide text-white truncate">
                  TRUE POWER
                </div>
                <div className="text-[10px] text-rose-200/75 tracking-wider truncate">
                  SOLUTIONS CRM
                </div>
              </div>
            )}
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-blue-200 hover:bg-white/10 shrink-0"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-blue-200 dark:text-[#A1A4B3] hover:bg-white/10 hover:text-white transition-colors shrink-0"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Workspace Selector */}
        {authorizedWorkspaces.length > 0 && (
          <div className={`shrink-0 border-b border-white/[0.08] ${isCollapsedDesktop ? 'p-2 space-y-1' : 'p-2.5 space-y-1.5'}`}>
            {!isCollapsedDesktop && (
              <div className="px-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Workspace
              </div>
            )}
            {authorizedWorkspaces.length === 1 ? (
              !isCollapsedDesktop && (
                <div className="px-2.5 py-2 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center gap-2">
                  <activeWorkspace.icon className="w-4 h-4 text-[#E15B64] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{activeWorkspace.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">{activeWorkspace.subtitle}</div>
                  </div>
                </div>
              )
            ) : (
              <div className={isCollapsedDesktop ? 'flex flex-col gap-1' : 'grid grid-cols-2 gap-1'}>
                {authorizedWorkspaces.map((ws, idx) => {
                  const WsIcon = ws.icon;
                  const isCurrent = activeWorkspace?.id === ws.id;
                  const spanFull =
                    !isCollapsedDesktop &&
                    authorizedWorkspaces.length % 2 === 1 &&
                    idx === authorizedWorkspaces.length - 1;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => handleSelectWorkspace(ws)}
                      title={ws.label}
                      className={`flex items-center ${
                        isCollapsedDesktop ? 'justify-center p-2' : 'gap-1.5 px-2 py-1.5'
                      } ${spanFull ? 'col-span-2' : ''} rounded-lg text-[11px] font-semibold transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white shadow-sm'
                          : 'bg-white/[0.04] text-slate-300/80 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <WsIcon className="w-3.5 h-3.5 shrink-0" />
                      {!isCollapsedDesktop && <span className="truncate">{ws.shortLabel}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Navigation Groups (Active Workspace + Website Control) */}
        <nav
          ref={!isMobile ? navScrollRef : undefined}
          onScroll={
            !isMobile
              ? (e) => {
                  sidebarScrollTopRef.current = e.currentTarget.scrollTop;
                }
              : undefined
          }
          className="sidebar-navigation flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-2.5 py-2.5 space-y-2.5 scrollbar-none"
        >
          {(activeWorkspace?.visibleGroups || []).map((group) => {
            const visibleItems = group.items.filter((item) => {
              return !item.perms || websiteAdmin || hasAnyPermission(...item.perms);
            });
            if (visibleItems.length === 0) return null;
            const isOpen = openGroups[group.id] !== false;
            return (
              <div key={group.id} className="space-y-0.5">
                {!isCollapsedDesktop ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full px-2.5 py-1 flex items-center justify-between text-[10px] font-bold tracking-wider uppercase text-blue-200/70 dark:text-[#A1A4B3] hover:text-white transition-colors"
                  >
                    <span className="truncate">{group.label}</span>
                    {isOpen ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />}
                  </button>
                ) : (
                  <div className="border-t border-white/10 dark:border-[#30313D] my-1.5" />
                )}

                {(isOpen || isCollapsedDesktop) && (
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const badgeCount =
                        item.badgeKey === 'newServiceEnquiries' ? newServiceEnquiries : 0;
                      return (
                        <NavLink
                          key={`${group.id}-${item.label}`}
                          to={item.path}
                          onMouseEnter={
                            isCollapsedDesktop
                              ? (e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setHoveredNavItem({
                                    label: item.label,
                                    top: rect.top + rect.height / 2
                                  });
                                }
                              : undefined
                          }
                          onMouseLeave={isCollapsedDesktop ? () => setHoveredNavItem(null) : undefined}
                          className={({ isActive }) =>
                            `group relative flex items-center ${
                              isCollapsedDesktop ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                            } rounded-xl text-xs font-medium transition-all duration-150 ${
                              isActive
                                ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white font-semibold shadow-[0_4px_16px_rgba(158,27,66,0.35)]'
                                : 'text-slate-300/80 hover:bg-white/[0.06] hover:text-white'
                            }`
                          }
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            {!isCollapsedDesktop && <span className="truncate">{item.label}</span>}
                          </div>
                          {badgeCount > 0 && !isCollapsedDesktop && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#FF8A24] text-white text-[10px] font-bold shrink-0">
                              {badgeCount}
                            </span>
                          )}
                          {badgeCount > 0 && isCollapsedDesktop && (
                            <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#FF8A24]" />
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#0A0A0E] text-[#172B45] dark:text-[#F5F6FA] transition-colors relative">
      {/* Subtle static ambient burgundy glow in dark mode */}
      <div className="pointer-events-none fixed inset-0 z-0 hidden dark:block overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 start-1/4 w-[520px] h-[520px] rounded-full bg-[#9E1B42]/[0.12] blur-[140px]" />
        <div className="absolute bottom-0 end-1/6 w-[420px] h-[420px] rounded-full bg-[#E15B64]/[0.07] blur-[140px]" />
      </div>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed top-0 start-0 h-[100dvh] z-30 transition-all duration-200 overflow-hidden ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Collapsed Sidebar Hover Tooltip (outside overflow-hidden so never clipped, works in LTR & RTL) */}
      {collapsed && hoveredNavItem && (
        <div
          style={{ top: hoveredNavItem.top }}
          className="hidden lg:flex items-center fixed start-[88px] -translate-y-1/2 z-50 pointer-events-none px-2.5 py-1.5 rounded-lg bg-[#0F172A] dark:bg-[#242530] text-white text-xs font-semibold shadow-xl border border-white/10 whitespace-nowrap"
        >
          {hoveredNavItem.label}
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-[100dvh] z-10 overflow-hidden">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:ps-[76px]' : 'lg:ps-[248px]'
        }`}
      >
        {prefs?.navbar === 'hidden' && (
          <div className="fixed top-3 end-4 z-30 flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] shadow-md text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => updatePreference('navbar', 'sticky')}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] shadow-md text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5]"
            >
              Show Topbar
            </button>
            <button
              type="button"
              onClick={() => setShowCustomizer(true)}
              className="p-2 rounded-xl bg-[#6255F5] text-white shadow-md"
              title="Customize Interface"
              aria-label="Customize Interface"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Topbar */}
        {prefs?.navbar !== 'hidden' && (
        <header className={`crm-header ${prefs?.navbar === 'static' ? 'relative' : 'sticky top-0'} z-20 h-16 px-4 sm:px-6 bg-white/90 dark:bg-[#121219]/80 backdrop-blur-xl border-b border-[#E5EAF2] dark:border-white/[0.08] flex items-center justify-between gap-3 no-print`}>
          {/* Left: Mobile toggle + Breadcrumb + Global Search */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-[#172B45] dark:text-[#F5F6FA] hover:bg-slate-50 dark:hover:bg-[#242530]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav className="hidden xl:flex items-center gap-1.5 text-xs shrink-0" aria-label="Breadcrumb">
              {breadcrumbs.map((c, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-slate-400">/</span>}
                  {c.path ? (
                    <Link
                      to={c.path}
                      className="text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5] dark:hover:text-[#7185FF] font-medium"
                    >
                      {c.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[#172B45] dark:text-[#F5F6FA]">{c.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>

            {/* Global Search */}
            <div className="relative flex-1 max-w-md ms-0 xl:ms-3" ref={searchRef}>
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#A1A4B3] absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads, customers, phone, TPS-SRV, bookings..."
                className="w-full ps-9 pe-8 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-xs text-[#172B45] dark:text-[#F5F6FA] placeholder-[#64748B] dark:placeholder-[#A1A4B3] focus:outline-none focus:ring-2 focus:ring-[#6255F5]/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setSearchOpen(false);
                  }}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchOpen && (
                <div className="absolute start-0 end-0 mt-1.5 bg-white dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl shadow-2xl overflow-hidden z-40 max-h-96 overflow-y-auto">
                  {searching ? (
                    <div className="p-4 text-xs text-[#64748B] dark:text-[#A1A4B3]">Searching CRM records...</div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-[#64748B] dark:text-[#A1A4B3]">
                      No matching leads, customers, enquiries, bookings, or products.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                      {searchResults.map((item, i) => (
                        <button
                          key={`${item.type}-${item.id}-${i}`}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            navigate(item.link);
                          }}
                          className="w-full px-4 py-2.5 text-start hover:bg-[#F4F7FC] dark:hover:bg-[#1D1E26] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA] truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] truncate">
                              {item.subtitle}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#6255F5]/10 dark:bg-[#7185FF]/15 text-[#6255F5] dark:text-[#7185FF] shrink-0">
                            {item.type} · {item.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Date, Quick Access, Customizer, Theme Toggle, Notifications, Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-block text-xs font-medium text-[#64748B] dark:text-[#A1A4B3] px-2">
              {todayLabel}
            </span>

            {/* Quick Access Shortcuts */}
            {QUICK_SHORTCUTS.length > 0 && (
              <div className="relative" ref={quickAccessRef}>
                <button
                  type="button"
                  onClick={() => setShowQuickAccess((v) => !v)}
                  aria-label="Quick Access Shortcuts"
                  title="Quick Access Shortcuts"
                  className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5] dark:hover:border-[#7185FF] transition-colors"
                >
                  <Zap className="w-4 h-4 text-[#FF8A24]" />
                </button>
                {showQuickAccess && (
                  <div className="absolute end-0 mt-2 w-72 bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl shadow-2xl p-3 z-40">
                    <div className="px-1 pb-2 mb-2 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between">
                      <span className="font-heading font-bold text-xs text-[#172B45] dark:text-[#F5F6FA]">Quick Access</span>
                      <span className="text-[10px] text-[#64748B]">Shortcuts</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {QUICK_SHORTCUTS.map((sc) => {
                        const Icon = sc.icon;
                        return (
                          <button
                            key={sc.path}
                            type="button"
                            onClick={() => {
                              setShowQuickAccess(false);
                              navigate(sc.path);
                            }}
                            className="flex items-center gap-2 p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5] dark:hover:border-[#7185FF] hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-start transition-colors"
                          >
                            <span className={`p-1.5 rounded-lg ${sc.color} shrink-0`}>
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-semibold truncate">{sc.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interface Customizer Button */}
            <button
              type="button"
              onClick={() => setShowCustomizer(true)}
              aria-label="Customize Interface"
              title="Customize Interface"
              className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5] dark:hover:border-[#7185FF] transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#6255F5] dark:text-[#7185FF]" />
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5] dark:hover:border-[#7185FF] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FF8A24]" /> : <Moon className="w-4 h-4 text-[#6255F5]" />}
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotifications((v) => !v)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] hover:border-[#6255F5] dark:hover:border-[#7185FF] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF8A24] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute end-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl shadow-2xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between">
                    <div>
                      <h4 className="font-heading font-bold text-sm text-[#172B45] dark:text-[#F5F6FA]">
                        Notifications
                      </h4>
                      <p className="text-[11px] text-[#64748B] dark:text-[#A1A4B3]">
                        {unreadCount} unread updates
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-[#6255F5] dark:text-[#7185FF] hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#E5EAF2] dark:divide-[#30313D]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#64748B] dark:text-[#A1A4B3]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id || n._id}
                          type="button"
                          onClick={() => handleMarkNotificationRead(n)}
                          className={`w-full px-4 py-3 text-start hover:bg-[#F4F7FC] dark:hover:bg-[#242530] transition-colors flex items-start gap-2.5 ${
                            !n.isRead ? 'bg-blue-50/40 dark:bg-[#7185FF]/[0.06]' : ''
                          }`}
                        >
                          <span
                            className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                              !n.isRead ? 'bg-[#FF8A24]' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA]">
                              {n.title}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] line-clamp-2 mt-0.5">
                              {n.message}
                            </div>
                            <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3] mt-1">
                              {n.type} · {formatDate(n.createdAt, true)}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu((v) => !v)}
                className="flex items-center gap-2 ps-1.5 pe-2.5 py-1.5 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] bg-[#F4F7FC] dark:bg-[#242530] hover:border-[#6255F5] dark:hover:border-[#7185FF] transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8C1D40] to-[#E15B64] text-white font-heading font-bold text-xs flex items-center justify-center shadow-sm">
                  {(user?.name || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-start">
                  <div className="text-xs font-semibold text-[#172B45] dark:text-[#F5F6FA] leading-none">
                    {user?.name || 'Admin'}
                  </div>
                  <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3] leading-none mt-1">
                    {user?.role || 'Super Admin'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] dark:text-[#A1A4B3]" />
              </button>

              {showProfileMenu && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl shadow-2xl py-2 z-50 text-xs overflow-hidden"
                >
                  {/* User Information */}
                  <div className="px-4 py-3 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6255F5] to-[#0757C8] text-white font-heading font-bold text-sm flex items-center justify-center shrink-0">
                      {(user?.name || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[#172B45] dark:text-[#F5F6FA] truncate">
                        {user?.name || 'User'}
                      </div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#A1A4B3] truncate">
                        {user?.email || user?.username}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#6255F5]/10 dark:bg-[#7185FF]/15 text-[#6255F5] dark:text-[#7185FF] text-[10px] font-semibold">
                        {user?.designation || user?.role}
                      </span>
                    </div>
                  </div>

                  {/* General */}
                  <div className="py-1.5">
                    <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] dark:text-[#A1A4B3]">
                      General
                    </div>
                    <Link
                      to="/admin/settings/profile"
                      role="menuitem"
                      onClick={() => setShowProfileMenu(false)}
                      className="px-4 py-2 hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-2.5 transition-colors"
                    >
                      <UserCircle className="w-3.5 h-3.5 text-[#64748B] dark:text-[#A1A4B3]" />
                      <span>Profile Settings</span>
                    </Link>
                    {hasAnyPermission('settings.manage', '*') && (
                      <Link
                        to="/admin/settings/company"
                        role="menuitem"
                        onClick={() => setShowProfileMenu(false)}
                        className="px-4 py-2 hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-2.5 transition-colors"
                      >
                        <Sliders className="w-3.5 h-3.5 text-[#64748B] dark:text-[#A1A4B3]" />
                        <span>Company Settings</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowCustomizer(true);
                      }}
                      className="w-full text-start px-4 py-2 hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-2.5 transition-colors"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#6255F5] dark:text-[#7185FF]" />
                      <span>Customize Interface</span>
                    </button>
                  </div>

                  {/* Quick Access */}
                  <div className="py-1.5 border-t border-[#E5EAF2] dark:border-[#30313D]">
                    <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] dark:text-[#A1A4B3]">
                      Quick Access
                    </div>
                    {user?.portalAccess !== false && Boolean(user?.employeeId || user?.employeeObjectId) && (
                      <Link
                        to="/employee/home"
                        role="menuitem"
                        onClick={() => setShowProfileMenu(false)}
                        className="px-4 py-2 hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-2.5 transition-colors"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-[#0757C8] dark:text-[#7185FF]" />
                        <span>Employee Portal</span>
                      </Link>
                    )}
                    <a
                      href="/"
                      target="_blank"
                      rel="noreferrer"
                      role="menuitem"
                      onClick={() => setShowProfileMenu(false)}
                      className="px-4 py-2 hover:bg-[#F4F7FC] dark:hover:bg-[#242530] text-[#172B45] dark:text-[#F5F6FA] flex items-center gap-2.5 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#64748B] dark:text-[#A1A4B3]" />
                      <span>Live Website</span>
                    </a>
                  </div>

                  {/* Account */}
                  <div className="pt-1.5 border-t border-[#E5EAF2] dark:border-[#30313D]">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full text-start px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2.5 font-semibold transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        )}

        {/* Page Content */}
        <main className={`crm-main relative z-10 flex-1 p-4 sm:p-6 lg:p-7 w-full mx-auto transition-all duration-200 ${prefs?.layout === 'compact' ? 'max-w-[1040px]' : 'max-w-[1600px]'}`}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <ErrorBoundary key={location.pathname}>
              {children || <Outlet />}
            </ErrorBoundary>
          </motion.div>
        </main>
      </div>

      {/* Interface Customizer Slide-Over Drawer */}
      {showCustomizer && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setShowCustomizer(false)} />
          <div className="relative w-80 max-w-[90vw] h-full bg-white dark:bg-[#1D1E26] border-s border-[#E5EAF2] dark:border-[#30313D] shadow-2xl flex flex-col z-10">
            <div className="px-5 py-4 border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-sm text-[#172B45] dark:text-[#F5F6FA]">Customize Interface</h3>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                  {saveStatus === 'saving' && (
                    <span className="inline-flex items-center gap-1 text-[#6255F5] dark:text-[#7185FF] font-medium">
                      <Loader2 className="w-3 h-3 animate-spin" /> Saving to profile...
                    </span>
                  )}
                  {saveStatus === 'saved' && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <Check className="w-3 h-3" /> Saved to your profile
                    </span>
                  )}
                  {saveStatus === 'error' && (
                    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                      <AlertCircle className="w-3 h-3" /> Sync failed
                    </span>
                  )}
                  {saveStatus === 'idle' && (
                    <span className="text-[#64748B] dark:text-[#A1A4B3]">Saved automatically to your profile.</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomizer(false)}
                aria-label="Close customizer"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#242530] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {saveStatus === 'error' && (
              <div className="mx-5 mt-3 p-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 flex items-center justify-between gap-2 text-[11px] text-red-700 dark:text-red-300">
                <span className="truncate">{saveError || 'Could not save preferences.'}</span>
                <button
                  type="button"
                  onClick={() => flushSave()}
                  className="px-2 py-1 rounded-lg bg-red-600 text-white font-semibold shrink-0 hover:bg-red-700"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Appearance */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Appearance</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'System', icon: Monitor }
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = prefs?.appearance === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updatePreference('appearance', opt.id)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 font-semibold transition-all ${
                          active
                            ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                            : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Theme Style</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'default', label: 'Default' },
                    { id: 'bordered', label: 'Bordered' },
                    { id: 'semi-dark', label: 'Semi Dark' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreference('theme', opt.id)}
                      className={`py-2 px-2 rounded-xl border font-semibold transition-all ${
                        prefs?.theme === opt.id
                          ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                          : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Navigation Sidebar</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'expanded', label: 'Expanded' },
                    { id: 'collapsed', label: 'Collapsed' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreference('navigation', opt.id)}
                      className={`py-2 px-3 rounded-xl border font-semibold transition-all ${
                        prefs?.navigation === opt.id
                          ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                          : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navbar */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Navbar Behavior</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'sticky', label: 'Sticky' },
                    { id: 'static', label: 'Static' },
                    { id: 'hidden', label: 'Hidden' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreference('navbar', opt.id)}
                      className={`py-2 px-2 rounded-xl border font-semibold transition-all ${
                        prefs?.navbar === opt.id
                          ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                          : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Layout */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Content Layout</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'wide', label: 'Wide (1600px)' },
                    { id: 'compact', label: 'Compact' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreference('layout', opt.id)}
                      className={`py-2 px-3 rounded-xl border font-semibold transition-all ${
                        prefs?.layout === opt.id
                          ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                          : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Direction */}
              <div className="space-y-2">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#64748B]">Reading Direction</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'ltr', label: 'Left to Right (LTR)' },
                    { id: 'rtl', label: 'Right to Left (RTL)' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreference('direction', opt.id)}
                      className={`py-2 px-2.5 rounded-xl border font-semibold transition-all ${
                        prefs?.direction === opt.id
                          ? 'border-[#6255F5] bg-[#6255F5]/10 text-[#6255F5]'
                          : 'border-[#E5EAF2] dark:border-[#30313D] hover:border-[#6255F5]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E5EAF2] dark:border-[#30313D] space-y-2.5">
              {confirmReset && (
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] space-y-2">
                  <div className="font-semibold text-amber-800 dark:text-amber-200">
                    Reset all interface settings to defaults?
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-200 font-semibold hover:bg-amber-100/60 dark:hover:bg-amber-500/20"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setConfirmReset(false);
                        const res = await resetPreferences();
                        if (res?.ok) {
                          toast.success('Interface settings reset to defaults');
                        } else {
                          toast.error(res?.error || 'Failed to save default preferences');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
                    >
                      Confirm Reset
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  disabled={savingDone}
                  className="px-3 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-[#242530] disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                </button>
                <button
                  type="button"
                  disabled={savingDone}
                  onClick={async () => {
                    setSavingDone(true);
                    const res = await flushSave();
                    setSavingDone(false);
                    if (res?.ok) {
                      toast.success('Interface preferences saved');
                      setConfirmReset(false);
                      setShowCustomizer(false);
                    } else {
                      toast.error(res?.error || 'Failed to save preferences. Please retry.');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#6255F5] hover:bg-[#5246e5] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {savingDone ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    'Done'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
