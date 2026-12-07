import axios from 'axios';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname.includes('pages.dev')
    ? 'https://tps-server.sakthiluci003.workers.dev/api'
    : '/api');

const client = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 12000
});

export const apiAssetUrl = (url = '') => {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return url;
  const apiOrigin = API_BASE.replace(/\/api\/?$/, '');
  return `${apiOrigin}${url}`;
};

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('tps_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshingPromise = null;

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    if (
      error?.response?.status === 401 &&
      original &&
      !original._retry &&
      !String(original.url || '').includes('/auth/login') &&
      !String(original.url || '').includes('/auth/refresh')
    ) {
      original._retry = true;
      try {
        if (!refreshingPromise) {
          const rt = localStorage.getItem('tps_refresh_token');
          refreshingPromise = axios
            .post(`${API_BASE}/auth/refresh`, rt ? { refreshToken: rt } : {}, { withCredentials: true })
            .finally(() => {
              refreshingPromise = null;
            });
        }
        const refreshRes = await refreshingPromise;
        if (refreshRes?.data?.success && refreshRes.data.token) {
          localStorage.setItem('tps_token', refreshRes.data.token);
          if (refreshRes.data.refreshToken) {
            localStorage.setItem('tps_refresh_token', refreshRes.data.refreshToken);
          }
          if (refreshRes.data.user) {
            localStorage.setItem('tps_user', JSON.stringify(refreshRes.data.user));
          }
          original.headers.Authorization = `Bearer ${refreshRes.data.token}`;
          return client(original);
        }
      } catch {
        // Refresh failed -> fall through cleanly to redirect
      }
    }

    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      const p = window.location.pathname;
      if (p.startsWith('/admin') && p !== '/admin/login') {
        localStorage.removeItem('tps_token');
        localStorage.removeItem('tps_refresh_token');
        localStorage.removeItem('tps_user');
        window.location.href = '/admin/login';
      } else if (p.startsWith('/employee') && p !== '/employee/login') {
        localStorage.removeItem('tps_token');
        localStorage.removeItem('tps_refresh_token');
        localStorage.removeItem('tps_user');
        window.location.href = '/employee/login';
      }
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Public Company / Catalog (pure backend MongoDB APIs — no static/mock fallbacks)
  getCompany: async () => {
    const res = await client.get('/company');
    return res.data.data;
  },

  getBrands: async () => {
    const res = await client.get('/brands');
    return res.data.data || [];
  },
  getAdminBrands: async () => (await client.get('/admin/brands')).data.data || [],

  getBrand: async (id) => {
    const res = await client.get(`/brands/${id}`);
    return res.data.data;
  },

  addBrand: async (data) => { const result = (await client.post('/brands', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },
  updateBrand: async (id, data) => { const result = (await client.put(`/brands/${id}`, data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },
  deleteBrand: async (id) => { const result = (await client.delete(`/brands/${id}`)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },

  getProducts: async (params = {}) => {
    const res = await client.get('/products', { params });
    return res.data.data || [];
  },

  getProduct: async (idOrSlug) => {
    const res = await client.get(`/products/${idOrSlug}`);
    return res.data.data;
  },

  addProduct: async (data) => { const result = (await client.post('/products', data)).data; if (typeof window !== 'undefined') window.dispatchEvent(new Event('website-content-updated')); return result; },
  updateProduct: async (id, data) => { const result = (await client.put(`/products/${id}`, data)).data; if (typeof window !== 'undefined') window.dispatchEvent(new Event('website-content-updated')); return result; },
  deleteProduct: async (id) => { const result = (await client.delete(`/products/${id}`)).data; if (typeof window !== 'undefined') window.dispatchEvent(new Event('website-content-updated')); return result; },

  getServices: async (params = {}) => {
    const res = await client.get('/services', { params });
    return res.data.data || [];
  },

  getService: async (id) => {
    const res = await client.get(`/services/${id}`);
    return res.data.data;
  },

  // Admin services catalog CRUD (requires auth)
  getAdminServices: async () => {
    const res = await client.get('/admin/services');
    return res.data.data || [];
  },
  createService: async (data) => { const result = (await client.post('/admin/services', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },
  updateService: async (id, data) => { const result = (await client.put(`/admin/services/${id}`, data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },
  deleteService: async (id) => { const result = (await client.delete(`/admin/services/${id}`)).data; window.dispatchEvent(new Event('website-content-updated')); return result; },

  // Service categories for public site dynamic filter
  getServiceCategories: async () => {
    const res = await client.get('/service-categories');
    return res.data.data || [];
  },

  // Public Website Submissions -> CRM Backend
  submitEnquiry: async (enquiryData) => {
    const res = await client.post('/enquiries', enquiryData);
    return res.data;
  },

  bookService: async (serviceData) => {
    const isFormData = typeof FormData !== 'undefined' && serviceData instanceof FormData;
    const res = await client.post(
      '/service-enquiries',
      serviceData,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
    return res.data;
  },

  // Auth
  login: async (username, password, rememberMe = false) => {
    try {
      const res = await client.post('/auth/login', {
        email: username,
        username,
        password,
        rememberMe
      });
      return res.data;
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message;
      }
      throw 'Unable to reach authentication server. Please ensure the backend server is running.';
    }
  },

  logout: async (refreshToken) => (await client.post('/auth/logout', refreshToken ? { refreshToken } : {})).data,
  impersonateUser: async (userId) => (await client.post(`/auth/impersonate/${userId}`)).data,
  exitImpersonation: async () => (await client.post('/auth/exit-impersonation')).data,
  logPortalSwitch: async (fromPortal, toPortal) => (await client.post('/auth/portal-switch', { fromPortal, toPortal })).data,
  refreshSession: async (refreshToken) => (await client.post('/auth/refresh', refreshToken ? { refreshToken } : {})).data,
  getMe: async () => (await client.get('/auth/me')).data,
  changePassword: async (data) => (await client.post('/auth/change-password', data)).data,
  updateProfile: async (data) => (await client.put('/auth/profile', data)).data,

  // Dashboard & Global Search
  getDashboardSummary: async (params = {}) => (await client.get('/dashboard/summary', { params })).data.data,
  getRoleDashboardSummary: async () => (await client.get('/dashboard/role-summary')).data,
  getDashboardLeads: async (params = {}) => (await client.get('/dashboard/leads', { params })).data.data,
  getDashboardServices: async (params = {}) => (await client.get('/dashboard/services', { params })).data.data,
  getDashboardFollowups: async () => (await client.get('/dashboard/followups')).data.data,
  globalSearch: async (q) => (await client.get('/search', { params: { q } })).data.data,

  // Leads
  getLeads: async (params = {}) => (await client.get('/leads', { params })).data,
  getLead: async (id) => (await client.get(`/leads/${id}`)).data.data,
  createLead: async (data) => (await client.post('/leads', data)).data,
  updateLead: async (id, data) => (await client.put(`/leads/${id}`, data)).data,
  deleteLead: async (id) => (await client.delete(`/leads/${id}`)).data,
  addLeadNote: async (id, text) => (await client.post(`/leads/${id}/notes`, { text })).data,
  addLeadCommunication: async (id, data) => (await client.post(`/leads/${id}/communications`, data)).data,
  convertLead: async (id, data = {}) => (await client.post(`/leads/${id}/convert`, data)).data,

  // Customers
  lookupCustomerByPhone: async (phone) => (await client.get('/customers/lookup-phone', { params: { phone } })).data,
  getCustomers: async (params = {}) => (await client.get('/customers', { params })).data,
  getCustomer: async (id) => (await client.get(`/customers/${id}`)).data.data,
  createCustomer: async (data) => (await client.post('/customers', data)).data,
  updateCustomer: async (id, data) => (await client.put(`/customers/${id}`, data)).data,
  deleteCustomer: async (id) => (await client.delete(`/customers/${id}`)).data,
  addCustomerProduct: async (id, data) => (await client.post(`/customers/${id}/products`, data)).data,
  addCustomerNote: async (id, text) => (await client.post(`/customers/${id}/notes`, { text })).data,

  // Service Enquiries
  getServiceEnquiries: async (params = {}) => (await client.get('/service-enquiries', { params })).data,
  getServiceEnquiry: async (id) => (await client.get(`/service-enquiries/${id}`)).data.data,
  createServiceEnquiry: async (data) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    return (
      await client.post(
        '/service-enquiries',
        data,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  updateServiceEnquiry: async (id, data) => (await client.patch(`/service-enquiries/${id}`, data)).data,
  updateServiceEnquiryApproval: async (id, data) => (await client.patch(`/service-enquiries/${id}/approval`, data)).data,
  uploadServiceEnquiryReceipt: async (id, payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.post(
        `/service-enquiries/${id}/receipt`,
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  addServiceEnquiryNote: async (id, text) => (await client.post(`/service-enquiries/${id}/notes`, { text })).data,
  deleteServiceEnquiry: async (id) => (await client.delete(`/service-enquiries/${id}`)).data,

  // Service Bookings
  getServiceBookings: async (params = {}) => (await client.get('/service-bookings', { params })).data,
  createServiceBooking: async (data) => (await client.post('/service-bookings', data)).data,
  updateServiceBooking: async (id, data) => (await client.put(`/service-bookings/${id}`, data)).data,
  deleteServiceBooking: async (id) => (await client.delete(`/service-bookings/${id}`)).data,

  // Service Records
  getServiceRecords: async (params = {}) => (await client.get('/service-records', { params })).data,
  createServiceRecord: async (data) => (await client.post('/service-records', data)).data,
  updateServiceRecord: async (id, data) => (await client.put(`/service-records/${id}`, data)).data,
  deleteServiceRecord: async (id) => (await client.delete(`/service-records/${id}`)).data,

  // Follow-ups
  getFollowUps: async (params = {}) => (await client.get('/followups', { params })).data,
  createFollowUp: async (data) => (await client.post('/followups', data)).data,
  updateFollowUp: async (id, data) => (await client.put(`/followups/${id}`, data)).data,
  deleteFollowUp: async (id) => (await client.delete(`/followups/${id}`)).data,

  // Warranties & AMC
  getWarranties: async (params = {}) => (await client.get('/warranties', { params })).data,
  createWarranty: async (data) => (await client.post('/warranties', data)).data,
  updateWarranty: async (id, data) => (await client.put(`/warranties/${id}`, data)).data,
  deleteWarranty: async (id) => (await client.delete(`/warranties/${id}`)).data,

  getAmcs: async (params = {}) => (await client.get('/amc', { params })).data,
  getAmcById: async (id) => (await client.get(`/amc/${id}`)).data.data,
  createAmc: async (data) => (await client.post('/amc', data)).data,
  updateAmc: async (id, data) => (await client.put(`/amc/${id}`, data)).data,
  renewAmc: async (id, data) => (await client.post(`/amc/${id}/renew`, data)).data,
  getAmcPayments: async (id) => (await client.get(`/amc/${id}/payments`)).data.data,
  recordAmcPayment: async (id, data) => (await client.post(`/amc/${id}/payments`, data)).data,
  updateAmcPayment: async (id, paymentId, data) => (await client.put(`/amc/${id}/payments/${paymentId}`, data)).data,
  deleteAmc: async (id) => (await client.delete(`/amc/${id}`)).data,

  // Dealers & Employees
  getDealers: async (params = {}) => (await client.get('/dealers', { params })).data,
  getDealerHistory: async (id) => (await client.get(`/dealers/${id}/history`)).data.data,
  createDealer: async (data) => (await client.post('/dealers', data)).data,
  updateDealer: async (id, data) => (await client.put(`/dealers/${id}`, data)).data,
  deleteDealer: async (id) => (await client.delete(`/dealers/${id}`)).data,

  getEmployees: async (params = {}) => (await client.get('/employees', { params })).data,
  getEmployeeTasks: async (id) => (await client.get(`/employees/${id}/tasks`)).data.data,
  createEmployee: async (data) => (await client.post('/employees', data)).data,
  updateEmployee: async (id, data) => (await client.put(`/employees/${id}`, data)).data,
  toggleEmployeeStatus: async (id, status) => (await client.patch(`/employees/${id}/status`, { status })).data,
  resetEmployeePassword: async (id, newPassword) => (await client.post(`/employees/${id}/reset-password`, { newPassword })).data,
  deleteEmployee: async (id) => (await client.delete(`/employees/${id}`)).data,

  // Master Data
  getMasterDropdowns: async () => (await client.get('/master/dropdowns')).data.data,
  getMasterList: async (resource) => (await client.get(`/master/${resource}`)).data.data,
  getSubcategories: async () => (await client.get('/master/subcategories')).data.data,
  bulkImportProducts: async (products) => (await client.post('/products/bulk-import', { products })).data,
  createMasterItem: async (resource, data) => (await client.post(`/master/${resource}`, data)).data,
  updateMasterItem: async (resource, id, data) => (await client.put(`/master/${resource}/${id}`, data)).data,
  deleteMasterItem: async (resource, id) => (await client.delete(`/master/${resource}/${id}`)).data,

  // Reports, Notifications, Settings
  getReport: async (type, params = {}) => (await client.get(`/reports/${type}`, { params })).data.data,
  getNotifications: async () => (await client.get('/notifications')).data,
  getNotificationPreferences: async () => (await client.get('/notifications/preferences')).data.data,
  updateNotificationPreferences: async (data) => (await client.put('/notifications/preferences', data)).data,
  subscribePushNotification: async (data) => (await client.post('/notifications/push-subscribe', data)).data,
  runNotificationSweep: async () => (await client.post('/notifications/sweep')).data,
  markNotificationRead: async (id) => (await client.patch(`/notifications/${id}/read`)).data,
  markNotificationUnread: async (id) => (await client.patch(`/notifications/${id}/unread`)).data,
  markAllNotificationsRead: async () => (await client.patch('/notifications/read-all')).data,
  clearNotification: async (id) => (await client.delete(`/notifications/${id}`)).data,
  clearReadNotifications: async () => (await client.delete('/notifications/clear-read')).data,
  clearAllNotifications: async () => (await client.delete('/notifications/clear-all')).data,
  getCompanySettings: async () => (await client.get('/settings/company')).data.data,
  updateCompanySettings: async (data) => {
    const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
    const result = (await client.put('/settings/company', data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)).data;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('website-content-updated'));
      try {
        localStorage.setItem('tps_website_updated_at', String(Date.now()));
        if (typeof BroadcastChannel !== 'undefined') {
          const bc = new BroadcastChannel('tps_website_sync');
          bc.postMessage({ ts: Date.now() });
          bc.close();
        }
      } catch {
        // ignore storage/channel errors
      }
    }
    return result;
  },
  getUsers: async () => (await client.get('/settings/users')).data.data,
  createUser: async (data) => (await client.post('/settings/users', data)).data,
  updateUser: async (id, data) => (await client.put(`/settings/users/${id}`, data)).data,
  deleteUser: async (id) => (await client.delete(`/settings/users/${id}`)).data,
  getRoles: async () => (await client.get('/settings/roles')).data.data,
  updateRole: async (id, data) => (await client.put(`/settings/roles/${id}`, data)).data,
  getActivityLogs: async () => (await client.get('/activity-logs')).data.data,

  // Enterprise RBAC Management (/api/rbac)
  getRbacPermissions: async () => (await client.get('/rbac/permissions')).data.data,
  getRbacRoles: async () => (await client.get('/rbac/roles')).data.data,
  updateRbacRole: async (id, data) => (await client.put(`/rbac/roles/${id}`, data)).data,
  getRbacUsers: async (params = {}) => (await client.get('/rbac/users', { params })).data,
  createRbacUser: async (data) => (await client.post('/rbac/users', data)).data,
  updateRbacUser: async (id, data) => (await client.put(`/rbac/users/${id}`, data)).data,
  toggleRbacUserStatus: async (id, isActive) => (await client.patch(`/rbac/users/${id}/status`, { isActive })).data,
  resetRbacUserPassword: async (id, newPassword, requireChange = true) =>
    (await client.post(`/rbac/users/${id}/reset-password`, { newPassword, requireChange })).data,
  getUserAccessConfig: async (id) => (await client.get(`/rbac/users/${id}/access`)).data.data,
  saveUserAccessConfig: async (id, data) => (await client.put(`/rbac/users/${id}/access`, data)).data,
  resetUserAccessDefaults: async (id) => (await client.post(`/rbac/users/${id}/access/reset`)).data,

  // HRMS & Employee Portal (/api/hrms)
  getEmployeeDashboard: async () => (await client.get('/hrms/employee-dashboard')).data.data,
  getMyServices: async () => (await client.get('/hrms/my-services')).data.data,
  updateMyServiceProgress: async (id, payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.patch(
        `/hrms/my-services/${id}/progress`,
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  getAttendanceToday: async (params = {}) => (await client.get('/hrms/attendance/today', { params })).data.data,
  uploadAttendancePhoto: async (blob) => {
    const fd = new FormData();
    fd.append('photo', blob, `attendance-${Date.now()}.jpg`);
    return (await client.post('/hrms/attendance/upload-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
  },
  checkInAttendance: async (data = {}) => (await client.post('/hrms/attendance/check-in', data)).data,
  checkOutAttendance: async (data = {}) => (await client.post('/hrms/attendance/check-out', data)).data,
  getAttendanceList: async (params = {}) => (await client.get('/hrms/attendance', { params })).data,
  getAttendanceDashboard: async (params = {}) => (await client.get('/hrms/attendance/dashboard', { params })).data.data,
  reconcileAttendance: async (date) => (await client.post('/hrms/attendance/reconcile', { date })).data,
  getHolidays: async (params = {}) => (await client.get('/hrms/holidays', { params })).data.data,
  createHoliday: async (data) => (await client.post('/hrms/holidays', data)).data,
  updateHoliday: async (id, data) => (await client.put(`/hrms/holidays/${id}`, data)).data,
  deleteHoliday: async (id) => (await client.delete(`/hrms/holidays/${id}`)).data,
  getShifts: async () => (await client.get('/hrms/shifts')).data.data,
  createShift: async (data) => (await client.post('/hrms/shifts', data)).data,
  updateShift: async (id, data) => (await client.put(`/hrms/shifts/${id}`, data)).data,
  deleteShift: async (id) => (await client.delete(`/hrms/shifts/${id}`)).data,
  getAttendanceSettings: async () => (await client.get('/hrms/attendance/settings')).data.data,
  updateAttendanceSettings: async (data) => (await client.put('/hrms/attendance/settings', data)).data,
  getLeaves: async (params = {}) => (await client.get('/hrms/leaves', { params })).data.data,
  getLeaveBalance: async (params = {}) => (await client.get('/hrms/leaves/balance', { params })).data.data,
  getLeaveTransactions: async (params = {}) => (await client.get('/hrms/leaves/transactions', { params })).data.data,
  createLeave: async (data) => (await client.post('/hrms/leaves', data)).data,
  reviewLeave: async (id, data) => (await client.patch(`/hrms/leaves/${id}/review`, data)).data,
  cancelLeave: async (id) => (await client.patch(`/hrms/leaves/${id}/cancel`)).data,
  getAttendanceCorrections: async (params = {}) => (await client.get('/hrms/attendance/corrections', { params })).data.data,
  createAttendanceCorrection: async (data) => (await client.post('/hrms/attendance/corrections', data)).data,
  reviewAttendanceCorrection: async (id, data) => (await client.patch(`/hrms/attendance/corrections/${id}/review`, data)).data,
  getMySalary: async () => (await client.get('/hrms/salary/me')).data.data,
  getPayrollList: async (params = {}) => (await client.get('/hrms/payroll', { params })).data.data,
  savePayrollRecord: async (data) => (await client.post('/hrms/payroll', data)).data,
  getPayslips: async () => (await client.get('/hrms/payslips')).data.data,
  getPayslipById: async (id) => (await client.get(`/hrms/payslips/${id}`)).data.data,
  generatePayslip: async (payrollId) => (await client.post('/hrms/payslips/generate', { payrollId })).data,
  getExpenseCategories: async () => (await client.get('/hrms/expense-categories')).data.data,
  createExpenseCategory: async (data) => (await client.post('/hrms/expense-categories', data)).data,
  updateExpenseCategory: async (id, data) => (await client.put(`/hrms/expense-categories/${id}`, data)).data,
  getExpenseDashboard: async (params = {}) => (await client.get('/hrms/expense-dashboard', { params })).data.data,
  getExpenses: async (params = {}) => (await client.get('/hrms/expenses', { params })).data.data,
  getExpenseHistory: async (id) => (await client.get(`/hrms/expenses/${id}/history`)).data.data,
  getExpenseModifications: async (params = {}) => (await client.get('/hrms/expense-modifications', { params })).data.data,
  createExpenseModification: async (payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.post(
        '/hrms/expense-modifications',
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  respondExpenseModification: async (id, payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.patch(
        `/hrms/expense-modifications/${id}/respond`,
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  cancelExpenseModification: async (id) => (await client.patch(`/hrms/expense-modifications/${id}/cancel`)).data,
  reviewExpenseModification: async (id, data) => (await client.patch(`/hrms/expense-modifications/${id}/review`, data)).data,
  submitExpense: async (payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.post(
        '/hrms/expenses',
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  updateExpense: async (id, payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    return (
      await client.put(
        `/hrms/expenses/${id}`,
        payload,
        isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
      )
    ).data;
  },
  decideExpense: async (id, data) => (await client.patch(`/hrms/expenses/${id}/decision`, data)).data,
  deleteExpense: async (id) => (await client.delete(`/hrms/expenses/${id}`)).data,
  getExpenseSettings: async () => (await client.get('/hrms/expense-settings')).data.data,
  updateExpenseSettings: async (data) => (await client.put('/hrms/expense-settings', data)).data,
  getFinancialSummary: async () => (await client.get('/hrms/financial-summary')).data.data,

  // Auth — Forgot/Reset Password & UI Preferences
  forgotPassword: async (email) => (await client.post('/auth/forgot-password', { email })).data,
  resetPassword: async (token, newPassword) => (await client.post('/auth/reset-password', { token, newPassword })).data,
  updateUiPreferences: async (prefs) => (await client.put('/auth/preferences', prefs)).data,
  updateTablePreferences: async (tableKey, visibleColumns) =>
    (await client.put('/auth/table-preferences', { tableKey, visibleColumns })).data,

  // RBAC — Custom Roles
  createRbacRole: async (data) => (await client.post('/rbac/roles', data)).data,
  deleteRbacRole: async (id) => (await client.delete(`/rbac/roles/${id}`)).data,

  // System Admin & Diagnostics (/api/system)
  getSystemHealth: async () => (await client.get('/system/health')).data.data,
  getSystemLogs: async (params = {}) => (await client.get('/system/logs', { params })).data,
  getSystemLogById: async (id) => (await client.get(`/system/logs/${id}`)).data.data,
  getSystemConfig: async () => (await client.get('/system/config')).data.data,
  updateSystemConfig: async (data) => (await client.put('/system/config', data)).data,
  runSystemReminders: async () => (await client.post('/system/reminders/run')).data,
  sendTestNotification: async () => (await client.post('/system/test-notification')).data
};
