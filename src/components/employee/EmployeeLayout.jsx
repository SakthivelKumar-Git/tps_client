import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  Wrench,
  Clock,
  FileText,
  Receipt,
  Bell,
  UserCircle,
  KeyRound,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  ShieldAlert,
} from 'lucide-react';
import { useAuth, canAccessAdminPortal, getHomeRouteForUser } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';
import { GlobalLoader } from '../common/Loaders';
import NotificationCentreDrawer from './NotificationCentreDrawer';
import { canViewEmployeeModule } from '../../utils/employeePermissions';
import { useToast } from '../admin/FeedbackModals';

export default function EmployeeLayout() {
  const { user, loading, logout, applySessionUpdate, hasAnyPermission } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const profileRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/employee/login', { replace: true });
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async (showSpinner = false) => {
    if (!user) return;
    if (showSpinner) setNotifLoading(true);
    try {
      const res = await api.getNotifications();
      const items = res?.data || [];
      setNotifications(items);
      setUnreadCount(Number(res?.unreadCount ?? items.filter((n) => !n.isRead).length));
    } catch {
      // Ignore silent polling errors
    } finally {
      if (showSpinner) setNotifLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications(false);
    const timer = setInterval(() => fetchNotifications(false), 30000);
    return () => clearInterval(timer);
  }, [user, location.pathname]);

  const handleOpenDrawer = () => {
    setProfileMenuOpen(false);
    setDrawerOpen(true);
    fetchNotifications(true);
  };

  if (loading || !user) {
    return <GlobalLoader title="TPS HOME" subtitle="Powering Smarter Business Operations." />;
  }

  const handleLogout = () => {
    logout();
    navigate('/employee/login', { replace: true });
  };

  const isImpersonating = Boolean(user?.impersonatedBy);
  const canOpenAdmin = canAccessAdminPortal(user, hasAnyPermission);
  const adminPortalRoute = ['Accountant', 'System Admin'].includes(user?.role)
    ? getHomeRouteForUser(user)
    : '/admin/dashboard';

  const handleOpenAdminPortal = async () => {
    setProfileMenuOpen(false);
    if (isImpersonating) {
      try {
        const res = await api.exitImpersonation();
        if (res?.token && res?.user) {
          applySessionUpdate(res.token, res.user);
          toast?.success?.('Restored Super Admin session');
          navigate('/admin/dashboard', { replace: true });
        }
      } catch (err) {
        toast?.error?.(err?.response?.data?.message || 'Unable to restore Super Admin session');
      }
      return;
    }
    api.logPortalSwitch('employee', 'admin').catch(() => {});
    navigate(adminPortalRoute);
  };

  const toggleGroup = (groupKey) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const menuGroups = [
    {
      key: 'DASHBOARD',
      title: 'DASHBOARD',
      items: [
        {
          label: 'Home',
          to: '/employee/home',
          icon: LayoutDashboard,
          show: true,
        },
      ],
    },
    {
      key: 'SALES & FOLLOW-UPS',
      title: 'SALES & FOLLOW-UPS',
      items: [
        {
          label: 'My Leads',
          to: '/employee/leads',
          icon: Users,
          show: canViewEmployeeModule('leads', user, hasAnyPermission),
        },
        {
          label: 'My Customers',
          to: '/employee/customers',
          icon: UserCheck,
          show: canViewEmployeeModule('customers', user, hasAnyPermission),
        },
        {
          label: 'Follow-ups',
          to: '/employee/follow-ups',
          icon: CalendarClock,
          show: canViewEmployeeModule('followups', user, hasAnyPermission),
        },
      ],
    },
    {
      key: 'SERVICES',
      title: 'SERVICES',
      items: [
        {
          label: 'My Services',
          to: '/employee/services',
          icon: Wrench,
          show: canViewEmployeeModule('services', user, hasAnyPermission),
        },
        {
          label: 'Service Bookings',
          to: '/admin/service-bookings',
          icon: ClipboardList,
          show: canViewEmployeeModule('serviceBookings', user, hasAnyPermission),
        },
      ],
    },
    {
      key: 'HR MANAGEMENT',
      title: 'HR MANAGEMENT',
      items: [
        {
          label: 'Attendance',
          to: '/employee/attendance',
          icon: Clock,
          show: canViewEmployeeModule('attendance', user, hasAnyPermission),
        },
        {
          label: 'Leave Management',
          to: '/employee/leaves',
          icon: CalendarDays,
          show: canViewEmployeeModule('leaves', user, hasAnyPermission),
        },
        {
          label: 'My Attendance History',
          to: '/employee/attendance-history',
          icon: CalendarRange,
          show: canViewEmployeeModule('attendance', user, hasAnyPermission),
        },
        {
          label: 'My Leave History',
          to: '/employee/leave-history',
          icon: FileText,
          show: canViewEmployeeModule('leaves', user, hasAnyPermission),
        },
      ],
    },
    {
      key: 'EXPENSE MANAGEMENT',
      title: 'EXPENSE MANAGEMENT',
      items: [
        {
          label: 'My Expenses',
          to: '/employee/expenses',
          icon: Receipt,
          show: canViewEmployeeModule('expenses', user, hasAnyPermission),
        },
        {
          label: 'My Payslips',
          to: '/employee/payslips',
          icon: FileText,
          show: canViewEmployeeModule('payslips', user, hasAnyPermission),
        },
      ],
    },
    {
      key: 'SETTINGS',
      title: 'SETTINGS',
      items: [
        {
          label: 'Notifications',
          to: '/employee/notifications',
          icon: Bell,
          show: true,
          badge: unreadCount > 0 ? unreadCount : null,
        },
        {
          label: 'My Profile',
          to: '/employee/profile',
          icon: UserCircle,
          show: true,
        },
        {
          label: 'Change Password',
          to: '/employee/change-password',
          icon: KeyRound,
          show: true,
        },
      ],
    },
  ];

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const initials = (user?.name || 'E')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full bg-[#140B11] dark:bg-[#0D0D13]/95 dark:backdrop-blur-xl text-white border-e border-white/[0.08]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.08] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8C1D40] to-[#E15B64] flex items-center justify-center font-bold text-xs tracking-wider text-white shadow-[0_4px_14px_rgba(158,27,66,0.45)] shrink-0">
            TPS
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-bold tracking-wide text-white truncate leading-tight">
              TPS EMPLOYEE
            </p>
            <p className="text-[10px] font-medium tracking-wider uppercase text-white/50 truncate">
              Self-Service Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Employee Profile Card */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="p-3 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#9E1B42] to-[#E15B64] flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-white/60 truncate capitalize">
              {user?.designation || user?.role?.replace(/_/g, ' ') || 'Employee'}
            </p>
            {user?.employeeId && (
              <p className="text-[10px] font-mono text-[#F28C97] mt-0.5 truncate">
                ID: {user.employeeId}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Menu Groups */}
      <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-2 space-y-4 scrollbar-none">
        {menuGroups.map((group) => {
          const visibleItems = group.items.filter((item) => item.show);
          if (visibleItems.length === 0) return null;
          const isCollapsed = Boolean(collapsedGroups[group.key]);

          return (
            <div key={group.key}>
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-white/45 hover:text-white/75 transition-colors"
              >
                <span>{group.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>

              {!isCollapsed && (
                <div className="mt-1 space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all duration-150 ${
                            isActive
                              ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white font-semibold shadow-[0_4px_16px_rgba(158,27,66,0.35)]'
                              : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                          }`
                        }
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge ? (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-white/20 text-white">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        ) : null}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-white/[0.08] space-y-1.5 shrink-0">
        {(canOpenAdmin || isImpersonating) && (
          <button
            type="button"
            onClick={handleOpenAdminPortal}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-[#F28C97] bg-[#9E1B42]/20 hover:bg-[#9E1B42]/35 border border-[#E15B64]/25 transition-all"
          >
            <span className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>{isImpersonating ? 'Return to Super Admin' : 'Open Admin Portal'}</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] w-full flex overflow-hidden bg-[#F4F7FC] dark:bg-[#0A0A0E] text-[#0E1E2E] dark:text-[#F4F7FC] relative">
      {/* Subtle Dark Mode Ambient Burgundy Glow */}
      <div className="pointer-events-none fixed inset-0 hidden dark:block overflow-hidden z-0">
        <div className="absolute -top-40 -right-40 w-[480px] h-[480px] rounded-full bg-[#9E1B42]/15 blur-[130px]" />
        <div className="absolute -bottom-40 left-40 w-[420px] h-[420px] rounded-full bg-[#E15B64]/10 blur-[130px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[252px] shrink-0 h-full overflow-hidden z-30">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-[272px] max-w-[85vw] h-full z-10 shadow-2xl overflow-hidden"
            >
              {renderSidebarBody()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        {/* Sticky Frosted Glass Header */}
        <header className="shrink-0 z-20 h-16 px-4 sm:px-6 flex items-center justify-between bg-white/90 dark:bg-[#121219]/80 backdrop-blur-xl border-b border-[#E5EAF2] dark:border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] text-[#0E1E2E] dark:text-white hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#526277] dark:text-white/60">
              <span className="inline-block w-2 h-2 rounded-full bg-[#9E1B42] dark:bg-[#E15B64]" />
              <span>{todayLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-[#526277] dark:text-white/75 hover:text-[#9E1B42] dark:hover:text-[#E15B64] hover:border-[#9E1B42]/30 dark:hover:border-[#E15B64]/30 transition-all"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Bell -> Opens Global Notification Centre Drawer */}
            <button
              type="button"
              onClick={handleOpenDrawer}
              className="relative p-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-white/[0.04] text-[#526277] dark:text-white/75 hover:text-[#9E1B42] dark:hover:text-[#E15B64] hover:border-[#9E1B42]/30 dark:hover:border-[#E15B64]/30 transition-all"
              aria-label="Open Notification Centre"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#8C1D40] to-[#E15B64] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-white/[0.04] hover:border-[#9E1B42]/35 dark:hover:border-[#E15B64]/35 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8C1D40] to-[#E15B64] text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[#0E1E2E] dark:text-white max-w-[120px] truncate">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-[#526277] dark:text-white/50 capitalize truncate">
                    {user?.role?.replace(/_/g, ' ') || 'Employee'}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#526277] dark:text-white/50" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#16161F] border border-[#E5EAF2] dark:border-white/[0.08] shadow-xl py-1.5 z-40">
                  <div className="px-3.5 py-2 border-b border-[#E5EAF2] dark:border-white/[0.08]">
                    <p className="text-xs font-semibold text-[#0E1E2E] dark:text-white truncate">
                      {user?.name}
                    </p>
                    <p className="text-[11px] text-[#526277] dark:text-white/55 truncate">
                      {user?.email || user?.employeeId}
                    </p>
                  </div>
                  <Link
                    to="/employee/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#0E1E2E] dark:text-white/85 hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <UserCircle className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
                    <span>Profile Settings</span>
                  </Link>
                  <Link
                    to="/employee/change-password"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#0E1E2E] dark:text-white/85 hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <KeyRound className="w-4 h-4 text-[#9E1B42] dark:text-[#E15B64]" />
                    <span>Change Password</span>
                  </Link>
                  <div className="my-1 border-t border-[#E5EAF2] dark:border-white/[0.08]" />
                  {(canOpenAdmin || isImpersonating) && (
                    <button
                      type="button"
                      onClick={handleOpenAdminPortal}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-[#9E1B42] dark:text-[#E15B64] hover:bg-[#9E1B42]/10 transition-colors"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      <span>{isImpersonating ? 'Return to Super Admin' : 'Open Admin Portal'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Impersonation Banner */}
        {isImpersonating && (
          <div className="shrink-0 px-4 sm:px-6 py-2 bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                Masked Employee View: <strong>{user?.name}</strong> (Session by {user?.impersonatedByName || 'Super Admin'})
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenAdminPortal}
              className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 font-semibold transition-colors"
            >
              Return to Super Admin
            </button>
          </div>
        )}

        {/* Independent Scrolling Page Content */}
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 sm:p-6">
          <div className="max-w-[1440px] w-full mx-auto">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </div>
        </main>
      </div>

      {/* Global Notification Centre Drawer */}
      <NotificationCentreDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        notifications={notifications}
        setNotifications={setNotifications}
        unreadCount={unreadCount}
        setUnreadCount={setUnreadCount}
        loading={notifLoading}
        onRefresh={() => fetchNotifications(true)}
      />
    </div>
  );
}
