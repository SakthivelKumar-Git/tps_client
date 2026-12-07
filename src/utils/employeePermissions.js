export const EMPLOYEE_MODULE_PERMISSIONS = {
  home: [],
  leads: ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn'],
  customers: ['customers.viewAll', 'customers.viewAssigned'],
  followups: ['followups.viewAll', 'followups.viewOwn'],
  services: ['services.viewAll', 'services.viewAssigned'],
  serviceBookings: ['services.viewAll'],
  attendance: ['attendance.viewOwn', 'attendance.viewTeam', 'attendance.viewAll', 'portal.access'],
  leaves: ['attendance.viewOwn', 'attendance.viewTeam', 'attendance.viewAll', 'portal.access'],
  expenses: ['expenses.viewOwn', 'expenses.viewTeam', 'expenses.viewAll', 'expenses.approve', 'expenses.manage', 'portal.access'],
  payslips: ['payslips.viewOwn', 'payslips.generate', 'portal.access'],
  notifications: [],
  profile: [],
  changePassword: []
};

export function canViewEmployeeModule(moduleKey, user, hasAnyPermission) {
  if (!user) return false;
  const required = EMPLOYEE_MODULE_PERMISSIONS[moduleKey];
  if (!required || required.length === 0) return true;
  if (user.role === 'Super Admin') return true;
  if (typeof hasAnyPermission === 'function') {
    if (hasAnyPermission(required)) return true;
  }
  const perms = user.permissions || [];
  if (perms.includes('*')) return true;
  // Self-service HR/Expense modules remain available to linked employees
  if (['attendance', 'leaves', 'expenses', 'payslips'].includes(moduleKey) && user.employeeObjectId) {
    return true;
  }
  return required.some((p) => perms.includes(p));
}
