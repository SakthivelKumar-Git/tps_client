import { matchPath } from 'react-router-dom';

/**
 * Centralized page metadata for every route across:
 * - Public Website
 * - Admin CRM & Auth
 * - Employee Self-Service Portal & Auth
 *
 * Keeps browser tab titles, meta descriptions, and page header copy consistent
 * without altering any route path, permission, or sidebar label.
 */

export const PUBLIC_ROUTES_META = [
  {
    path: '/',
    title: 'True Power Solutions',
    description:
      'Authorized sales, installation, and service partner for water pumps, heat pumps, solar water heaters, RO plants, and rainwater filtration systems in Salem.',
    // browserTitle: 'True Power Solutions - Water Pumps, Heating & Water Treatment in Salem',
    portal: 'public',
  },
  {
    path: '/about',
    title: 'About True Power Solutions',
    description:
      'Learn about True Power Solutions in Salem, our authorized brand partnerships, engineering expertise, and commitment to reliable water and heating systems.',
    browserTitle: 'About Us | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/services',
    title: 'Installation, Repair & Maintenance Services',
    description:
      'Explore professional installation, commissioning, repair, and AMC maintenance services for pumps, heat pumps, RO plants, and water softeners.',
    browserTitle: 'Services | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/products',
    title: 'Water Pumps, Heating & Treatment Products',
    description:
      'Browse our full catalog of residential, commercial, and industrial pumps, pressure boosters, heat pumps, controllers, and water treatment systems.',
    browserTitle: 'Products | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/products/:slug',
    title: 'Product Details',
    description:
      'View specifications, applications, and technical support options for True Power Solutions water and heating products.',
    browserTitle: 'Product Details | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/brands',
    title: 'Authorized Brand Partners',
    description:
      'Discover the authorized pump, motor, heat pump, water treatment, and controller brands supported by True Power Solutions.',
    browserTitle: 'Our Brands | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/projects',
    title: 'Completed Projects & Installations',
    description:
      'See residential, commercial, and industrial water pumping, heating, and treatment installations completed by True Power Solutions.',
    browserTitle: 'Projects | True Power Solutions',
    portal: 'public',
  },
  {
    path: '/contact',
    title: 'Contact & Service Enquiry',
    description:
      'Get in touch with True Power Solutions in Salem for product quotes, site visits, installation support, or service bookings.',
    browserTitle: 'Contact Us | True Power Solutions',
    portal: 'public',
  },
];

export const ADMIN_ROUTES_META = [
  // Auth
  {
    path: '/admin/login',
    title: 'Admin CRM Sign In',
    description: 'Sign in to access the True Power Solutions Admin CRM workspace.',
    browserTitle: 'Sign In | TPS CRM',
    portal: 'admin-auth',
  },
  {
    path: '/admin/forgot-password',
    title: 'Forgot Password',
    description: 'Request a password reset link for your True Power Solutions CRM account.',
    browserTitle: 'Forgot Password | TPS CRM',
    portal: 'admin-auth',
  },
  {
    path: '/admin/reset-password',
    title: 'Reset Password',
    description: 'Set a new password for your True Power Solutions CRM account.',
    browserTitle: 'Reset Password | TPS CRM',
    portal: 'admin-auth',
  },

  // HR & Attendance
  {
    path: '/admin/hr/attendance',
    title: 'HR Attendance Dashboard',
    description: 'Monitor daily employee attendance, clock-in photos, working hours, and attendance reports.',
    browserTitle: 'HR Attendance | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/hr/leaves',
    title: 'Leave Management',
    description: 'Review and approve employee leave requests integrated with attendance tracking.',
    browserTitle: 'Leave Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/hr/holidays',
    title: 'Holiday Management',
    description: 'Configure company holidays, optional holidays, and regional holiday calendars.',
    browserTitle: 'Holiday Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/hr/shifts',
    title: 'Shift & Attendance Settings',
    description: 'Configure employee shifts, working hours, break rules, grace periods, and thresholds.',
    browserTitle: 'Shift & Attendance Settings | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/hr/corrections',
    title: 'Attendance Corrections & Approvals',
    description: 'Review and approve missed clock-in, missed clock-out, and time correction requests.',
    browserTitle: 'Attendance Corrections | TPS CRM',
    portal: 'admin',
  },

  // Dashboard
  {
    path: '/admin/dashboard',
    title: 'Overview - Business Dashboard',
    description: 'Monitor leads, customers, service operations, and overall business performance.',
    browserTitle: 'Overview - Business Dashboard | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/accountant',
    title: 'Accountant Dashboard',
    description: 'Track revenue, payroll, expenses, and financial health across operations.',
    browserTitle: 'Accountant Dashboard | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/system-health',
    title: 'System Health',
    description: 'Monitor database connectivity, runtime diagnostics, and backend service status.',
    browserTitle: 'System Health | TPS CRM',
    portal: 'admin',
  },

  // Leads
  {
    path: '/admin/leads',
    title: 'Lead Management',
    description: 'Manage customer enquiries, track lead progress, and coordinate sales follow-ups.',
    browserTitle: 'Lead Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/leads/:id',
    title: 'Lead Details',
    description: 'Review enquiry details, activity timeline, quotations, and follow-up actions for this lead.',
    browserTitle: 'Lead Details | TPS CRM',
    portal: 'admin',
    breadcrumbs: [
      { label: 'Leads', path: '/admin/leads' },
      { label: 'Lead Details' },
    ],
  },
  {
    path: '/admin/lead-status-report',
    title: 'Lead Status Report',
    description: 'Analyze lead pipeline distribution, conversion stages, and status breakdowns.',
    browserTitle: 'Lead Status Report | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/warranty-report',
    title: 'Warranty Report & Management',
    description: 'Track active product warranties, expiry timelines, and coverage records.',
    browserTitle: 'Warranty Report & Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/amc-expired-report',
    title: 'AMC Expiry Report',
    description: 'Monitor expired and upcoming Annual Maintenance Contracts for timely renewals.',
    browserTitle: 'AMC Expiry Report | TPS CRM',
    portal: 'admin',
  },

  // Clients & HR
  {
    path: '/admin/customers',
    title: 'Customer Management',
    description: 'Maintain customer profiles, installations, service history, and contact records.',
    browserTitle: 'Customer Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/customers/:id',
    title: 'Customer Profile',
    description: 'View customer contact details, installed equipment, service records, and AMC history.',
    browserTitle: 'Customer Profile | TPS CRM',
    portal: 'admin',
    breadcrumbs: [
      { label: 'Customers', path: '/admin/customers' },
      { label: 'Customer Profile' },
    ],
  },
  {
    path: '/admin/dealers',
    title: 'Dealer & Trade Partner Management',
    description: 'Manage dealer accounts, trade partners, and B2B distribution relationships.',
    browserTitle: 'Dealer & Trade Partner Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/employees',
    title: 'Employee Management',
    description: 'Manage employee profiles, roles, departments, salaries, and staff assignments.',
    browserTitle: 'Employee Management | TPS CRM',
    portal: 'admin',
  },

  // Follow-ups
  {
    path: '/admin/followups',
    title: 'Follow-up Management',
    description: 'Schedule, prioritize, and complete pending customer and sales follow-ups.',
    browserTitle: 'Follow-up Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/followup-history',
    title: 'Follow-up History',
    description: 'Review completed follow-up logs, call outcomes, and historical customer interactions.',
    browserTitle: 'Follow-up History | TPS CRM',
    portal: 'admin',
  },

  // Service Management
  {
    path: '/admin/service-enquiries',
    title: 'Service Enquiries',
    description: 'Review incoming service requests and convert enquiries into scheduled bookings.',
    browserTitle: 'Service Enquiries | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-bookings',
    title: 'Service Bookings',
    description: 'Schedule service visits, assign technicians, and manage booking statuses.',
    browserTitle: 'Service Bookings | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-details',
    title: 'Service Management',
    description: 'Track active service jobs, spare parts usage, technician notes, and billing.',
    browserTitle: 'Service Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-history',
    title: 'Service History',
    description: 'Browse completed service jobs, resolution summaries, and customer service logs.',
    browserTitle: 'Service History | TPS CRM',
    portal: 'admin',
  },

  // Master Data
  {
    path: '/admin/brands',
    title: 'Brand Management',
    description: 'Manage authorized product brands, logos, descriptions, and display settings.',
    browserTitle: 'Brand Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/products',
    title: 'Product Management',
    description: 'Manage product catalog items, specifications, pricing details, and visibility.',
    browserTitle: 'Product Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/product-categories',
    title: 'Product Categories',
    description: 'Organize products into structured top-level categories for CRM and website.',
    browserTitle: 'Product Categories | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/subcategories',
    title: 'Subcategory Management',
    description: 'Manage product subcategories under main categories for accurate classification.',
    browserTitle: 'Subcategory Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/public-services',
    title: 'Website Service Offerings',
    description: 'Configure service offerings displayed on the public True Power Solutions website.',
    browserTitle: 'Website Service Offerings | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-categories',
    title: 'Service Categories',
    description: 'Define service categories used across service enquiries, bookings, and reports.',
    browserTitle: 'Service Categories | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-types',
    title: 'Service Types',
    description: 'Configure service job types such as installation, repair, inspection, and AMC.',
    browserTitle: 'Service Types | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/service-areas',
    title: 'Service Areas',
    description: 'Manage serviceable cities, zones, and pin codes covered by your field team.',
    browserTitle: 'Service Areas | TPS CRM',
    portal: 'admin',
  },

  // Reports
  {
    path: '/admin/reports/leads',
    title: 'Lead Reports',
    description: 'Analyze lead volume, sources, conversion rates, and sales team performance.',
    browserTitle: 'Lead Reports | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/reports/services',
    title: 'Service Reports',
    description: 'Review service turnaround times, ticket volumes, and technician completion metrics.',
    browserTitle: 'Service Reports | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/reports/customers',
    title: 'Customer Reports',
    description: 'Inspect customer growth, retention trends, and regional distribution.',
    browserTitle: 'Customer Reports | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/reports/revenue',
    title: 'Financial & Revenue Reports',
    description: 'Track revenue breakdowns, invoicing totals, and financial performance trends.',
    browserTitle: 'Financial & Revenue Reports | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/reports/upcoming-followups',
    title: 'Upcoming Follow-ups Report',
    description: 'View upcoming scheduled follow-ups across sales and service teams.',
    browserTitle: 'Upcoming Follow-ups Report | TPS CRM',
    portal: 'admin',
  },

  // Finance & Payroll
  {
    path: '/admin/payroll',
    title: 'Payroll Management',
    description: 'Process monthly staff payroll, salary slips, deductions, and payout records.',
    browserTitle: 'Payroll Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/expenses',
    title: 'Expense Management',
    description: 'Record, categorize, and approve operational and field staff expenses.',
    browserTitle: 'Expense Management | TPS CRM',
    portal: 'admin',
  },

  // Access & Settings
  {
    path: '/admin/users',
    title: 'User Management',
    description: 'Manage CRM user accounts, login access, and active statuses.',
    browserTitle: 'User Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/roles',
    title: 'Role Management',
    description: 'Create and configure staff roles and organizational access levels.',
    browserTitle: 'Role Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/permissions',
    title: 'Permissions Matrix',
    description: 'Configure module-level permissions across user roles and staff accounts.',
    browserTitle: 'Permissions Matrix | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/permissions/:userId',
    title: 'User Permissions',
    description: 'Customize granular module and action permissions for an individual user.',
    browserTitle: 'User Permissions | TPS CRM',
    portal: 'admin',
    breadcrumbs: [
      { label: 'Permissions', path: '/admin/permissions' },
      { label: 'User Permissions' },
    ],
  },
  {
    path: '/admin/settings/users',
    title: 'User Accounts & Access',
    description: 'Manage CRM user accounts, login access, and active statuses.',
    browserTitle: 'User Accounts & Access | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/settings/roles',
    title: 'Role Configuration',
    description: 'Create and configure staff roles and organizational access levels.',
    browserTitle: 'Role Configuration | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/settings/company',
    title: 'Company Settings',
    description: 'Configure company identity, billing details, prefixes, and system preferences.',
    browserTitle: 'Company Settings | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/settings/profile',
    title: 'Profile Settings',
    description: 'Manage your personal profile information, contact details, and password.',
    browserTitle: 'Profile Settings | TPS CRM',
    portal: 'admin',
  },

  // Website Management (CMS)
  {
    path: '/admin/website/profile',
    title: 'Company Profile',
    description: 'Edit public website company story, mission, highlights, and brand summary.',
    browserTitle: 'Company Profile | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/website/contact',
    title: 'Contact Information',
    description: 'Update public website phone numbers, email addresses, office location, and hours.',
    browserTitle: 'Contact Information | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/website/footer',
    title: 'Footer Management',
    description: 'Manage public footer sections, visibility toggles, links, and copyright text.',
    browserTitle: 'Footer Management | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/website/homepage',
    title: 'Homepage Content',
    description: 'Customize public homepage hero copy, featured sections, and call-to-action blocks.',
    browserTitle: 'Homepage Content | TPS CRM',
    portal: 'admin',
  },
  {
    path: '/admin/website/social',
    title: 'Social Media Links',
    description: 'Manage social media profile URLs linked across the public website and footer.',
    browserTitle: 'Social Media Links | TPS CRM',
    portal: 'admin',
  },
];

export const EMPLOYEE_ROUTES_META = [
  // Auth
  {
    path: '/employee/login',
    title: 'Employee Portal Sign In',
    description: 'Sign in to the True Power Solutions Employee Self-Service Portal.',
    browserTitle: 'Sign In | TPS Employee Portal',
    portal: 'employee-auth',
  },
  {
    path: '/employee/forgot-password',
    title: 'Forgot Password',
    description: 'Request a password reset link for your Employee Portal account.',
    browserTitle: 'Forgot Password | TPS Employee Portal',
    portal: 'employee-auth',
  },
  {
    path: '/employee/reset-password',
    title: 'Reset Password',
    description: 'Set a new password for your Employee Portal account.',
    browserTitle: 'Reset Password | TPS Employee Portal',
    portal: 'employee-auth',
  },

  // Portal
  {
    path: '/employee/home',
    title: 'Employee Dashboard',
    description: 'View your daily tasks, attendance summary, assigned leads, and service updates.',
    browserTitle: 'Dashboard | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/leads',
    title: 'My Leads',
    description: 'View and update leads assigned to you and log customer follow-ups.',
    browserTitle: 'My Leads | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/leads/:id',
    title: 'Lead Details',
    description: 'Inspect assigned lead details, notes, and follow-up history.',
    browserTitle: 'Lead Details | TPS Employee Portal',
    portal: 'employee',
    breadcrumbs: [
      { label: 'My Leads', path: '/employee/leads' },
      { label: 'Lead Details' },
    ],
  },
  {
    path: '/employee/customers',
    title: 'My Customers',
    description: 'Access customer profiles, equipment details, and contact records assigned to you.',
    browserTitle: 'My Customers | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/customers/:id',
    title: 'Customer Profile',
    description: 'View customer profile, installed products, and service history.',
    browserTitle: 'Customer Profile | TPS Employee Portal',
    portal: 'employee',
    breadcrumbs: [
      { label: 'My Customers', path: '/employee/customers' },
      { label: 'Customer Profile' },
    ],
  },
  {
    path: '/employee/follow-ups',
    title: 'My Follow-ups',
    description: 'Track your scheduled callbacks, meetings, and pending follow-up tasks.',
    browserTitle: 'My Follow-ups | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/services',
    title: 'Assigned Service Jobs',
    description: 'View and update service visits, installations, and repair jobs assigned to you.',
    browserTitle: 'Service Jobs | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/attendance',
    title: 'Attendance & Check-in',
    description: 'View your daily attendance log, check-in records, and monthly summary.',
    browserTitle: 'Attendance | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/salary',
    title: 'Salary Overview',
    description: 'Review your current salary structure, allowances, and earnings breakdown.',
    browserTitle: 'Salary Overview | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/payslips',
    title: 'Payslips',
    description: 'View and download your monthly salary payslips.',
    browserTitle: 'Payslips | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/expenses',
    title: 'My Expenses',
    description: 'Submit expense claims and track reimbursement approval status.',
    browserTitle: 'My Expenses | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/notifications',
    title: 'Notifications',
    description: 'Stay updated with task assignments, approvals, and system alerts.',
    browserTitle: 'Notifications | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/profile',
    title: 'My Profile',
    description: 'View your employee profile, role details, and personal contact information.',
    browserTitle: 'My Profile | TPS Employee Portal',
    portal: 'employee',
  },
  {
    path: '/employee/change-password',
    title: 'Change Password',
    description: 'Update your Employee Portal login password to keep your account secure.',
    browserTitle: 'Change Password | TPS Employee Portal',
    portal: 'employee',
  },
];

export const ALL_ROUTES_META = [
  ...ADMIN_ROUTES_META,
  ...EMPLOYEE_ROUTES_META,
  ...PUBLIC_ROUTES_META,
];

const NOT_FOUND_META = {
  admin: {
    path: '/admin/*',
    title: 'Page Not Found',
    description: 'The requested Admin CRM page could not be found.',
    browserTitle: 'Page Not Found | TPS CRM',
    portal: 'admin',
  },
  employee: {
    path: '/employee/*',
    title: 'Page Not Found',
    description: 'The requested Employee Portal page could not be found.',
    browserTitle: 'Page Not Found | TPS Employee Portal',
    portal: 'employee',
  },
  public: {
    path: '*',
    title: 'Page Not Found',
    description: 'The page you are looking for does not exist on True Power Solutions.',
    browserTitle: 'Page Not Found | True Power Solutions',
    portal: 'public',
  },
};

/**
 * Resolves the route metadata object for a given pathname.
 * Uses react-router-dom's matchPath so dynamic segments (:id, :slug, :userId) match cleanly.
 */
export function resolveRouteMeta(pathname = '/') {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  for (const entry of ALL_ROUTES_META) {
    if (matchPath({ path: entry.path, end: true }, normalized)) {
      return entry;
    }
  }

  if (normalized.startsWith('/admin')) {
    return NOT_FOUND_META.admin;
  }
  if (normalized.startsWith('/employee')) {
    return NOT_FOUND_META.employee;
  }
  return NOT_FOUND_META.public;
}
