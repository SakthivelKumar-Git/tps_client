import { api } from '../services/api';

/**
 * Central portal-aware notification navigation handler.
 * Preserves Admin CRM vs Employee Portal isolation and checks permissions.
 */
export async function handleNotificationNavigation(
  notification,
  { pathname = '', navigate, hasAnyPermission, toast, onMarkedRead } = {}
) {
  if (!notification) return;

  const isEmployeePortal = pathname.startsWith('/employee');
  const portalPrefix = isEmployeePortal ? '/employee' : '/admin';
  const model = notification.relatedModel || '';
  const relatedId = notification.relatedId ? String(notification.relatedId) : '';

  if (!notification.isRead && (notification.id || notification._id)) {
    api.markNotificationRead(notification.id || notification._id).catch(() => {});
    if (onMarkedRead) onMarkedRead(notification.id || notification._id);
  }

  const checkPerms = (perms) => {
    if (!perms || perms.length === 0 || !hasAnyPermission) return true;
    return hasAnyPermission(...perms);
  };

  let target = '';
  let requiredPerms = [];

  switch (model) {
    case 'Lead':
      requiredPerms = ['leads.viewAll', 'leads.viewTeam', 'leads.viewOwn'];
      target = relatedId ? `${portalPrefix}/leads/${relatedId}` : `${portalPrefix}/leads`;
      break;
    case 'Customer':
      requiredPerms = ['customers.viewAll', 'customers.viewAssigned'];
      target = relatedId ? `${portalPrefix}/customers/${relatedId}` : `${portalPrefix}/customers`;
      break;
    case 'ServiceEnquiry':
      requiredPerms = ['services.viewAll', 'services.viewAssigned'];
      target = isEmployeePortal
        ? '/employee/services'
        : relatedId
          ? `/admin/service-enquiries?id=${encodeURIComponent(relatedId)}`
          : '/admin/service-enquiries';
      break;
    case 'ServiceBooking':
      requiredPerms = ['services.viewAll', 'services.viewAssigned'];
      target = isEmployeePortal
        ? '/employee/services'
        : relatedId
          ? `/admin/service-bookings?id=${encodeURIComponent(relatedId)}`
          : '/admin/service-bookings';
      break;
    case 'ServiceRecord':
      requiredPerms = ['services.viewAll', 'services.viewAssigned'];
      target = isEmployeePortal
        ? '/employee/services'
        : relatedId
          ? `/admin/service-details?id=${encodeURIComponent(relatedId)}`
          : '/admin/service-details';
      break;
    case 'FollowUp':
      requiredPerms = ['followups.viewAll', 'followups.viewOwn'];
      target = isEmployeePortal
        ? relatedId
          ? `/employee/follow-ups?id=${encodeURIComponent(relatedId)}`
          : '/employee/follow-ups'
        : relatedId
          ? `/admin/followups?id=${encodeURIComponent(relatedId)}`
          : '/admin/followups';
      break;
    case 'Attendance':
      target = isEmployeePortal ? '/employee/attendance' : '/admin/hr/attendance';
      break;
    case 'Leave':
      target = isEmployeePortal ? '/employee/attendance' : '/admin/hr/leaves';
      break;
    case 'AmcContract':
      requiredPerms = ['master.view'];
      target = isEmployeePortal ? '' : '/admin/amc-expired-report';
      break;
    case 'Warranty':
      requiredPerms = ['master.view'];
      target = isEmployeePortal ? '' : '/admin/warranty';
      break;
    case 'Expense':
      requiredPerms = ['expenses.viewOwn', 'expenses.viewTeam', 'expenses.viewAll', 'expenses.approve', 'expenses.manage'];
      target = isEmployeePortal ? '/employee/expenses' : '/admin/expenses';
      break;
    default: {
      const rawLink = notification.link || '';
      if (isEmployeePortal && rawLink.startsWith('/admin/leads/')) {
        target = rawLink.replace('/admin/leads/', '/employee/leads/');
      } else if (isEmployeePortal && rawLink.startsWith('/admin/customers/')) {
        target = rawLink.replace('/admin/customers/', '/employee/customers/');
      } else if (isEmployeePortal && rawLink.startsWith('/admin/')) {
        target = '/employee/notifications';
      } else {
        target = rawLink || `${portalPrefix}/notifications`;
      }
      break;
    }
  }

  if (!checkPerms(requiredPerms) || !target) {
    toast?.error?.('You do not have permission to view this assigned record.');
    return;
  }

  if (navigate) navigate(target);
}
