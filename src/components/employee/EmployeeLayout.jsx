import React, { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from '../ErrorBoundary';
import { GlobalLoader } from '../common/Loaders';
import {
  Home,
  Wrench,
  CalendarClock,
  Wallet,
  FileText,
  Receipt,
  Bell,
  Send,
  User,
  KeyRound,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../admin/FeedbackModals';
import { api } from '../../services/api';

export default function EmployeeLayout() {
  const { user, logout, isAuthenticated, loading, hasPermission, hasAnyPermission, isHrFeatureEnabled } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [testingNotif, setTestingNotif] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/employee/login', { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    if (
      !loading &&
      isAuthenticated &&
      user?.mustChangePassword &&
      location.pathname !== '/employee/change-password'
    ) {
      navigate('/employee/change-password', { replace: true });
    }
  }, [loading, isAuthenticated, user, location.pathname, navigate]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (loading || !isAuthenticated) {
    return (
      <GlobalLoader
        variant="fullscreen"
        title="Employee Self-Service Portal"
        subtitle="Syncing your assigned workspace..."
      />
    );
  }

  const handleTestNotification = async () => {
    if (testingNotif) return;
    setTestingNotif(true);
    try {
      await api.sendTestNotification();
      toast.success('Test notification generated in your inbox!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to trigger test notification');
    } finally {
      setTestingNotif(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/employee/login', { replace: true });
  };

  const canAccessCrm =
    user && ['Super Admin', 'Admin', 'Manager', 'Accountant', 'System Admin'].includes(user.role);

  const menuGroups = [
    {
      label: 'DASHBOARD',
      items: [{ label: 'Home', path: '/employee/home', icon: Home, show: true }]
    },
    {
      label: 'SALES & FOLLOW-UPS',
      items: [
        {
          label: 'My Leads',
          path: '/employee/leads',
          icon: LayoutDashboard,
          show: hasAnyPermission('leads.viewOwn', 'leads.viewTeam', 'leads.viewAll')
        },
        {
          label: 'My Customers',
          path: '/employee/customers',
          icon: User,
          show: hasAnyPermission('customers.viewAssigned', 'customers.viewAll')
        },
        {
          label: 'Follow-ups',
          path: '/employee/follow-ups',
          icon: CalendarClock,
          show: hasAnyPermission('followups.viewOwn', 'followups.viewAll')
        }
      ]
    },
    {
      label: 'SERVICES',
      items: [
        {
          label: 'My Services',
          path: '/employee/services',
          icon: Wrench,
          show: hasAnyPermission('services.viewAssigned', 'services.viewAll')
        }
      ]
    },
    ...(isHrFeatureEnabled
      ? [
          {
            label: 'HR MANAGEMENT',
            items: [
              { label: 'My Attendance', path: '/employee/attendance', icon: CalendarClock, show: hasPermission('attendance.viewOwn') },
              { label: 'Salary Breakdown', path: '/employee/salary', icon: Wallet, show: hasPermission('payroll.viewOwn') },
              { label: 'My Payslip', path: '/employee/payslips', icon: FileText, show: hasPermission('payslips.viewOwn') }
            ]
          }
        ]
      : []),
    {
      label: 'EXPENSE MANAGEMENT',
      items: [
        {
          label: 'My Expenses',
          path: '/employee/expenses',
          icon: Receipt,
          show: hasAnyPermission('expenses.viewOwn', 'expenses.createOwn')
        }
      ]
    },
    {
      label: 'SETTINGS',
      items: [
        { label: 'Notifications', path: '/employee/notifications', icon: Bell, show: hasPermission('notifications.viewOwn') },
        {
          label: testingNotif ? 'Testing Alert...' : 'Test Notifications',
          action: handleTestNotification,
          icon: Send,
          show: hasAnyPermission('notifications.manage', 'system.view') || user?.role === 'Super Admin' || user?.role === 'Admin'
        },
        { label: 'My Profile', path: '/employee/profile', icon: User, show: true },
        { label: 'Change Password', path: '/employee/change-password', icon: KeyRound, show: true }
      ]
    }
  ]
    .map((g) => ({ ...g, items: g.items.filter((i) => i.show) }))
    .filter((g) => g.items.length > 0);

  const renderSidebarBody = (isMobile = false) => (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#171821] text-[#172B45] dark:text-[#F5F6FA] border-r border-[#E5EAF2] dark:border-[#30313D] select-none overflow-hidden">
      {/* Header with Transparent Company Logo */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5EAF2] dark:border-[#30313D] shrink-0">
        <Link to="/employee/home" className="flex items-center gap-2.5 min-w-0">
          <img
            src="/assets/images/tps-logo.png"
            alt="TRUE POWER SOLUTIONS"
            className="h-9 w-auto max-w-[92px] object-contain shrink-0"
          />
          <div className="min-w-0">
            <div className="font-heading font-bold text-xs tracking-wide text-[#082B55] dark:text-white truncate">
              TPS EMPLOYEE
            </div>
            <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3] truncate">
              Self-Service Portal
            </div>
          </div>
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F4F7FC] dark:hover:bg-[#242530]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Employee Badge */}
      <div className="mx-4 mt-4 p-3.5 rounded-2xl bg-[#F4F7FC] dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6255F5] to-[#0757C8] text-white flex items-center justify-center font-heading font-bold text-sm shrink-0">
          {(user?.name || 'E').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-xs text-[#172B45] dark:text-white truncate">{user?.name}</div>
          <div className="text-[10px] text-[#6255F5] dark:text-[#7185FF] font-semibold truncate">
            {user?.designation || user?.role}
          </div>
          {user?.employeeId && (
            <div className="text-[10px] text-[#64748B] dark:text-[#A1A4B3]">{user.employeeId}</div>
          )}
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <nav className="sidebar-navigation flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-5">
        {menuGroups.map((group) => (
          <div key={group.label} className="space-y-1.5">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] dark:text-[#A1A4B3]">
              {group.label}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                if (item.action) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#172B45] dark:text-[#E2E8F0] hover:bg-[#F4F7FC] dark:hover:bg-[#242530] transition-colors"
                    >
                      <Icon className="w-4 h-4 text-[#475569] dark:text-[#A1A4B3] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                }
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition-all ${
                        isActive
                          ? 'bg-[#EEF0FF] dark:bg-[#6255F5]/20 text-[#6255F5] dark:text-[#8E9BFF] font-semibold'
                          : 'text-[#172B45] dark:text-[#E2E8F0] font-medium hover:bg-[#F4F7FC] dark:hover:bg-[#242530]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pinned Footer Actions */}
      <div className="p-4 border-t border-[#E5EAF2] dark:border-[#30313D] space-y-1.5 shrink-0 bg-white dark:bg-[#171821]">
        {canAccessCrm && (
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0757C8] dark:text-[#7185FF] hover:bg-[#F4F7FC] dark:hover:bg-[#242530]"
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Open Admin CRM</span>
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#111218] text-[#172B45] dark:text-[#F5F6FA] transition-colors">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex flex-col fixed top-0 left-0 h-[100dvh] w-[264px] z-30 overflow-hidden">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[9980] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-[100dvh] z-10 shadow-2xl overflow-hidden">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[264px]">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 bg-white/95 dark:bg-[#1D1E26]/95 backdrop-blur-md border-b border-[#E5EAF2] dark:border-[#30313D] flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-[#172B45] dark:text-[#F5F6FA] hover:bg-[#F4F7FC] dark:hover:bg-[#242530]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img
              src="/assets/images/tps-logo.png"
              alt="TPS"
              className="lg:hidden h-8 w-auto object-contain"
            />
            <span className="font-heading font-bold text-sm sm:text-base truncate">
              Employee Self-Service Portal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5]"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/employee/notifications"
              className="p-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-[#64748B] dark:text-[#A1A4B3] hover:text-[#6255F5]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-20 sm:pb-8 max-w-[1400px] w-full mx-auto">
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
