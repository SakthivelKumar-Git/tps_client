import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Link, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import ErrorBoundary from './components/ErrorBoundary';
import { GlobalLoader } from './components/common/Loaders';
import RouteMetaSync from './components/common/RouteMetaSync';
import { useAuth, getHomeRouteForUser } from './context/AuthContext';
import { CrmCacheProvider } from './context/CrmCacheContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import ProductEnquiryModal from './components/ProductEnquiryModal';

// Public Pages (eager — small, used by all visitors)
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Brands from './pages/Brands';
import ProjectsGallery from './pages/ProjectsGallery';
import Contact from './pages/Contact';

// Admin CRM Layout + Login (eager — always needed in portal)
import AdminLayout from './components/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';

// Employee Layout + Login (eager)
import EmployeeLayout from './components/employee/EmployeeLayout';
import EmployeeLoginPage from './pages/employee/EmployeeLoginPage';

// Admin CRM Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import LeadsPage from './pages/admin/LeadsPage';
import LeadDetailPage from './pages/admin/LeadDetailPage';
import CustomersPage from './pages/admin/CustomersPage';
import CustomerDetailPage from './pages/admin/CustomerDetailPage';
import ServiceEnquiriesPage from './pages/admin/ServiceEnquiriesPage';
import ServiceBookingsPage from './pages/admin/ServiceBookingsPage';
import ServiceDetailsPage from './pages/admin/ServiceDetailsPage';
import FollowUpsPage from './pages/admin/FollowUpsPage';
import { WarrantyReportPage, AmcReportPage, LeadStatusReportPage } from './pages/admin/WarrantyAmcPages';
import { DealersPage, EmployeesPage } from './pages/admin/DealersEmployeesPages';
import { BrandsPage, ProductsPage, MasterListPage, ServiceCatalogPage } from './pages/admin/MasterDataPages';
import ReportsPage from './pages/admin/ReportsPage';
import {
  AdminUsersPage,
  RolesPermissionsPage,
  CompanySettingsPage,
  WebsiteContentPage,
  ProfileSettingsPage
} from './pages/admin/SettingsPages';
import {
  UsersManagementPage,
  RolesMatrixPage,
  UserAccessConfigPage
} from './pages/admin/UserManagementPages';
import {
  AccountantDashboardPage,
  PayrollManagementPage,
  ExpensesApprovalPage
} from './pages/admin/AccountantPages';
import SystemAdminPage from './pages/admin/SystemAdminPage';

// Employee Portal (Web + Mobile Responsive)
import {
  EmployeeHomePage,
  EmployeeServicesPage,
  EmployeeAttendancePage,
  EmployeeSalaryPage,
  EmployeePayslipsPage,
  EmployeeExpensesPage,
  EmployeeNotificationsPage,
  EmployeeProfilePage,
  EmployeeChangePasswordPage
} from './pages/employee/EmployeePortalPages';
import {
  EmployeeLeaveManagementPage,
  EmployeeLeaveHistoryPage,
  EmployeeAttendanceHistoryPage
} from './pages/employee/EmployeeLeaveAndHistoryPages';

// Auth — Forgot / Reset Password
import { ForgotPasswordPage, ResetPasswordPage } from './pages/auth/PasswordRecoveryPages';

// HR & Attendance
const HrAttendanceDashboardPage = React.lazy(() => import('./pages/admin/HrAttendancePages').then((m) => ({ default: m.HrAttendanceDashboardPage })));
const HrHolidaysPage = React.lazy(() => import('./pages/admin/HrAttendancePages').then((m) => ({ default: m.HrHolidaysPage })));
const HrShiftsSettingsPage = React.lazy(() => import('./pages/admin/HrAttendancePages').then((m) => ({ default: m.HrShiftsSettingsPage })));
const HrLeavesPage = React.lazy(() => import('./pages/admin/HrAttendancePages').then((m) => ({ default: m.HrLeavesPage })));
const HrCorrectionsPage = React.lazy(() => import('./pages/admin/HrAttendancePages').then((m) => ({ default: m.HrCorrectionsPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFound({ adminMode = false }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-20 px-4 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-brand-light dark:bg-[#242530] text-brand-blue dark:text-[#7185FF] flex items-center justify-center font-extrabold text-2xl font-heading">
        404
      </div>
      <h1 className="font-heading font-extrabold text-3xl text-brand-navy dark:text-[#F5F6FA]">
        Page Not Found
      </h1>
      <p className="text-sm text-brand-slate dark:text-[#A1A4B3] max-w-md">
        {adminMode
          ? 'The CRM module or record route you requested does not exist.'
          : 'The water system or page you are looking for does not exist or has been relocated.'}
      </p>
      <Link
        to={adminMode ? '/admin/dashboard' : '/'}
        className="px-6 py-3 rounded-full bg-brand-navy hover:bg-brand-blue text-white text-xs font-semibold transition-all shadow-brand"
      >
        {adminMode ? 'Return to CRM Overview' : 'Return to Home Page'}
      </Link>
    </div>
  );
}

function PermissionRoute({ perms, children }) {
  const { user, loading, hasAnyPermission } = useAuth();
  if (loading) return null;
  const websiteAdmin = perms?.includes('website.manage') && ['Admin', 'Super Admin'].includes(user?.role);
  if (!perms || perms.length === 0 || websiteAdmin || hasAnyPermission(perms)) return children;
  const fallbackRoute = getHomeRouteForUser(user);
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-extrabold text-2xl font-heading">
        403
      </div>
      <h1 className="font-heading font-extrabold text-2xl text-brand-navy dark:text-[#F5F6FA]">
        Access Restricted
      </h1>
      <p className="text-sm text-brand-slate dark:text-[#A1A4B3] max-w-md">
        Your role ({user?.role || 'User'}) does not have permission to open this module.
      </p>
      <Link
        to={fallbackRoute}
        className="px-6 py-2.5 rounded-full bg-brand-navy hover:bg-brand-blue text-white text-xs font-semibold transition-all shadow-brand"
      >
        Return to Authorized Workspace
      </Link>
    </div>
  );
}

function FeatureDisabledRoute({ flag = 'hrManagementEnabled', title = 'HR Management Temporarily Disabled', children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.featureFlags?.[flag]) return children;
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-extrabold text-xl font-heading">
        SOON
      </div>
      <h1 className="font-heading font-extrabold text-2xl text-brand-navy dark:text-[#F5F6FA]">{title}</h1>
      <p className="text-sm text-brand-slate dark:text-[#A1A4B3] max-w-md">
        This HR module is temporarily hidden by system feature flag for an upcoming release while preserving all existing database records.
      </p>
      <Link
        to={getHomeRouteForUser(user)}
        className="px-6 py-2.5 rounded-full bg-brand-navy hover:bg-brand-blue text-white text-xs font-semibold transition-all shadow-brand"
      >
        Return to Workspace
      </Link>
    </div>
  );
}

export default function App() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const location = useLocation();
  const isPortalRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/employee');

  return (
    <MotionConfig reducedMotion="user">
      <CrmCacheProvider>
      <div className="min-h-screen flex flex-col bg-white text-brand-dark overflow-x-clip selection:bg-brand-orange selection:text-white">
        <ScrollToTop />
        <RouteMetaSync />

        {!isPortalRoute && (
          <Navbar onOpenQuoteModal={() => setIsQuoteModalOpen(true)} />
        )}

        <main className="flex-1">
          <ErrorBoundary>
            <React.Suspense
              fallback={
                <GlobalLoader
                  variant="fullscreen"
                  title="TPS HOME"
                  subtitle="Powering Smarter Business Operations."
                />
              }
            >
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:slug" element={<ProductDetail />} />
              <Route path="/brands" element={<Brands />} />
              <Route path="/projects" element={<ProjectsGallery />} />
              <Route path="/contact" element={<Contact />} />

              {/* Admin Auth */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/forgot-password" element={<ForgotPasswordPage portal="admin" />} />
              <Route path="/admin/reset-password" element={<ResetPasswordPage portal="admin" />} />

              {/* Persistent Admin CRM Shell */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="hr/attendance" element={<PermissionRoute perms={['employees.view', 'employees.viewTeam', 'attendance.viewAll', 'attendance.viewTeam', 'attendance.viewOwn']}><HrAttendanceDashboardPage /></PermissionRoute>} />
                <Route path="hr/holidays" element={<PermissionRoute perms={['employees.view', 'attendance.viewAll', 'settings.manage']}><HrHolidaysPage /></PermissionRoute>} />
                <Route path="hr/shifts" element={<PermissionRoute perms={['employees.view', 'attendance.viewAll', 'settings.manage']}><HrShiftsSettingsPage /></PermissionRoute>} />
                <Route path="hr/leaves" element={<PermissionRoute perms={['employees.view', 'employees.viewTeam', 'attendance.viewAll', 'attendance.viewTeam', 'attendance.viewOwn']}><HrLeavesPage /></PermissionRoute>} />
                <Route path="hr/corrections" element={<PermissionRoute perms={['employees.view', 'attendance.viewAll', 'attendance.viewTeam']}><HrCorrectionsPage /></PermissionRoute>} />

                {/* Leads */}
                <Route path="leads" element={<LeadsPage />} />
                <Route path="leads/:id" element={<LeadDetailPage />} />
                <Route path="lead-status-report" element={<LeadStatusReportPage />} />
                <Route path="warranty-report" element={<WarrantyReportPage />} />
                <Route path="amc-expired-report" element={<AmcReportPage />} />

                {/* Clients */}
                <Route path="customers" element={<CustomersPage />} />
                <Route path="customers/:id" element={<CustomerDetailPage />} />
                <Route path="dealers" element={<DealersPage />} />
                <Route path="employees" element={<EmployeesPage />} />

                {/* Follow-ups */}
                <Route path="followups" element={<FollowUpsPage defaultView="upcoming" />} />
                <Route path="followup-history" element={<FollowUpsPage defaultView="history" />} />

                {/* Service Management */}
                <Route path="service-enquiries" element={<ServiceEnquiriesPage />} />
                <Route path="service-bookings" element={<ServiceBookingsPage />} />
                <Route path="service-details" element={<ServiceDetailsPage />} />
                <Route path="service-history" element={<ServiceDetailsPage historyMode />} />

                {/* Master Data */}
                <Route path="brands" element={<PermissionRoute perms={['website.manage']}><BrandsPage /></PermissionRoute>} />
                <Route path="products" element={<ProductsPage />} />
                <Route
                  path="product-categories"
                  element={
                    <MasterListPage
                      resource="product-categories"
                      title="Product Categories"
                      subtitle="Manage product categories used across catalog and lead forms."
                      fields={[
                        { key: 'name', label: 'Category Name', required: true },
                        { key: 'description', label: 'Description' }
                      ]}
                    />
                  }
                />
                <Route
                  path="subcategories"
                  element={
                    <MasterListPage
                      resource="subcategories"
                      title="Product Subcategories"
                      subtitle="Manage product subcategories linked to parent categories."
                      fields={[
                        { key: 'categoryName', label: 'Parent Category Name', required: true },
                        { key: 'name', label: 'Subcategory Name', required: true },
                        { key: 'description', label: 'Description' }
                      ]}
                    />
                  }
                />
                <Route
                  path="public-services"
                  element={<PermissionRoute perms={['website.manage']}><ServiceCatalogPage /></PermissionRoute>}
                />
                <Route
                  path="service-categories"
                  element={
                    <PermissionRoute perms={['website.manage']}>
                      <MasterListPage
                        resource="service-categories"
                        title="Service Categories"
                        subtitle="Manage technical service categories synced with website booking forms."
                        fields={[
                          { key: 'name', label: 'Category Name', required: true },
                          { key: 'description', label: 'Description' }
                        ]}
                      />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="service-types"
                  element={
                    <MasterListPage
                      resource="service-types"
                      title="Service Types"
                      subtitle="Manage standard service offerings, durations, and base pricing."
                      fields={[
                        { key: 'name', label: 'Service Type Name', required: true },
                        { key: 'category', label: 'Service Category', required: true },
                        { key: 'estimatedDuration', label: 'Estimated Duration', defaultValue: '2 Hours' },
                        { key: 'basePrice', label: 'Base Price (₹)', type: 'number', defaultValue: 0 }
                      ]}
                    />
                  }
                />
                <Route
                  path="service-areas"
                  element={
                    <MasterListPage
                      resource="service-areas"
                      title="Service Areas"
                      subtitle="Manage coverage zones and PIN codes for technician dispatch."
                      fields={[
                        { key: 'name', label: 'Area Name', required: true },
                        { key: 'city', label: 'City', defaultValue: 'Salem' },
                        { key: 'pincode', label: 'PIN Code' },
                        { key: 'zone', label: 'Zone' }
                      ]}
                    />
                  }
                />

                {/* Reports */}
                <Route path="reports/leads" element={<ReportsPage reportType="leads" />} />
                <Route path="reports/services" element={<ReportsPage reportType="services" />} />
                <Route path="reports/customers" element={<ReportsPage reportType="customers" />} />
                <Route path="reports/revenue" element={<ReportsPage reportType="revenue" />} />
                <Route path="reports/upcoming-followups" element={<ReportsPage reportType="upcoming-followups" />} />

                {/* Accountant, Payroll & Expenses */}
                <Route
                  path="accountant"
                  element={
                    <PermissionRoute perms={['financials.view', 'reports.viewFinancial']}>
                      <AccountantDashboardPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="payroll"
                  element={
                    <FeatureDisabledRoute title="Payroll Module Temporarily Disabled">
                      <PermissionRoute perms={['payroll.viewAll', 'payroll.manage', 'payslips.generate']}>
                        <PayrollManagementPage />
                      </PermissionRoute>
                    </FeatureDisabledRoute>
                  }
                />
                <Route
                  path="expenses"
                  element={
                    <PermissionRoute perms={['expenses.viewAll', 'expenses.viewTeam', 'expenses.approve', 'expenses.manage', 'expenses.viewOwn']}>
                      <ExpensesApprovalPage />
                    </PermissionRoute>
                  }
                />

                {/* System Administration */}
                <Route
                  path="system-health"
                  element={
                    <PermissionRoute perms={['system.view', 'system.manage']}>
                      <SystemAdminPage />
                    </PermissionRoute>
                  }
                />

                {/* Enterprise RBAC Users, Roles & Permissions */}
                <Route
                  path="users"
                  element={
                    <PermissionRoute perms={['users.view', 'permissions.manage']}>
                      <UsersManagementPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="roles"
                  element={
                    <PermissionRoute perms={['permissions.manage', 'users.view']}>
                      <RolesMatrixPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="permissions"
                  element={
                    <PermissionRoute perms={['permissions.manage']}>
                      <UserAccessConfigPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="permissions/:userId"
                  element={
                    <PermissionRoute perms={['permissions.manage']}>
                      <UserAccessConfigPage />
                    </PermissionRoute>
                  }
                />

                {/* Settings */}
                <Route
                  path="settings/users"
                  element={
                    <PermissionRoute perms={['users.view', 'permissions.manage']}>
                      <UsersManagementPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="settings/roles"
                  element={
                    <PermissionRoute perms={['permissions.manage', 'users.view']}>
                      <RolesMatrixPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="settings/company"
                  element={
                    <PermissionRoute perms={['settings.manage']}>
                      <CompanySettingsPage />
                    </PermissionRoute>
                  }
                />
                <Route path="settings/profile" element={<ProfileSettingsPage />} />
                <Route path="website/profile" element={<PermissionRoute perms={['website.manage']}><WebsiteContentPage section="profile" /></PermissionRoute>} />
                <Route path="website/contact" element={<PermissionRoute perms={['website.manage']}><WebsiteContentPage section="contact" /></PermissionRoute>} />
                <Route path="website/footer" element={<PermissionRoute perms={['website.manage']}><WebsiteContentPage section="footer" /></PermissionRoute>} />
                <Route path="website/homepage" element={<PermissionRoute perms={['website.manage']}><WebsiteContentPage section="homepage" /></PermissionRoute>} />
                <Route path="website/social" element={<PermissionRoute perms={['website.manage']}><WebsiteContentPage section="social" /></PermissionRoute>} />

                {/* Admin 404 */}
                <Route path="*" element={<NotFound adminMode />} />
              </Route>

              {/* Employee Portal Auth & Nested Responsive Routes (Web & Mobile) */}
              <Route path="/employee/login" element={<EmployeeLoginPage />} />
              <Route path="/employee/forgot-password" element={<ForgotPasswordPage portal="employee" />} />
              <Route path="/employee/reset-password" element={<ResetPasswordPage portal="employee" />} />
              <Route path="/employee" element={<EmployeeLayout />}>
                <Route index element={<Navigate to="/employee/home" replace />} />
                <Route path="home" element={<EmployeeHomePage />} />
                <Route path="leads" element={<LeadsPage />} />
                <Route path="leads/:id" element={<LeadDetailPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="customers/:id" element={<CustomerDetailPage />} />
                <Route path="follow-ups" element={<FollowUpsPage />} />
                <Route path="services" element={<EmployeeServicesPage />} />
                <Route path="attendance" element={<EmployeeAttendancePage />} />
                <Route path="attendance-history" element={<EmployeeAttendanceHistoryPage />} />
                <Route path="leaves" element={<EmployeeLeaveManagementPage />} />
                <Route path="leave-history" element={<EmployeeLeaveHistoryPage />} />
                <Route path="salary" element={<EmployeeSalaryPage />} />
                <Route path="payslips" element={<EmployeePayslipsPage />} />
                <Route path="expenses" element={<EmployeeExpensesPage />} />
                <Route path="notifications" element={<EmployeeNotificationsPage />} />
                <Route path="profile" element={<EmployeeProfilePage />} />
                <Route path="change-password" element={<EmployeeChangePasswordPage />} />
                <Route path="*" element={<NotFound adminMode />} />
              </Route>

              {/* Public 404 Catch-All */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </React.Suspense>
          </ErrorBoundary>
        </main>

        {!isPortalRoute && <Footer />}
        {!isPortalRoute && <FloatingWhatsApp />}

        <ProductEnquiryModal
          product={null}
          isOpen={isQuoteModalOpen}
          onClose={() => setIsQuoteModalOpen(false)}
        />
      </div>
      </CrmCacheProvider>
    </MotionConfig>
  );
}
