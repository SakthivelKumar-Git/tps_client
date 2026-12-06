import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const ADMIN_PORTAL_PERMISSIONS = [
  'leads.viewAll',
  'leads.viewTeam',
  'customers.viewAll',
  'services.viewAll',
  'employees.view',
  'employees.viewTeam',
  'attendance.viewAll',
  'attendance.viewTeam',
  'followups.viewAll',
  'financials.view',
  'payroll.viewAll',
  'payroll.manage',
  'payslips.generate',
  'expenses.viewAll',
  'expenses.viewTeam',
  'expenses.approve',
  'expenses.manage',
  'reports.viewBusiness',
  'reports.viewTeam',
  'reports.viewFinancial',
  'master.view',
  'website.manage',
  'users.view',
  'permissions.manage',
  'settings.manage',
  'system.view',
  'system.manage'
];

export const canAccessAdminPortal = (user, hasAnyPermission) => {
  if (!user) return false;
  if (user.role === 'Super Admin') return true;
  if (typeof hasAnyPermission === 'function') {
    return hasAnyPermission(ADMIN_PORTAL_PERMISSIONS);
  }
  const perms = user.permissions || [];
  if (perms.includes('*')) return true;
  return ADMIN_PORTAL_PERMISSIONS.some((p) => perms.includes(p));
};

export const getHomeRouteForUser = (user) => {
  if (!user) return '/employee/login';
  if (user.mustChangePassword) return '/employee/change-password';
  const role = (user.role || '').trim();
  if (role === 'Super Admin' || role === 'Admin' || role === 'Manager') return '/admin/dashboard';
  if (role === 'Accountant') return '/admin/accountant';
  if (role === 'System Admin') return '/admin/system-health';
  return '/employee/home';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tps_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('tps_token') || null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('tps_token')));
  const verifiedTokenRef = useRef(null);

  const refreshMe = useCallback(async () => {
    if (!token) return null;
    try {
      const res = await api.getMe();
      if (res?.success && res.user) {
        verifiedTokenRef.current = token;
        setUser(res.user);
        localStorage.setItem('tps_user', JSON.stringify(res.user));
        return res.user;
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        verifiedTokenRef.current = null;
        setUser(null);
        setToken(null);
        localStorage.removeItem('tps_token');
        localStorage.removeItem('tps_user');
      }
    }
    return null;
  }, [token]);

  useEffect(() => {
    let mounted = true;
    const verify = async () => {
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      if (verifiedTokenRef.current === token) {
        if (mounted) setLoading(false);
        return;
      }
      await refreshMe();
      if (mounted) setLoading(false);
    };
    verify();
    return () => {
      mounted = false;
    };
  }, [token, refreshMe]);

  const login = async (username, password, rememberMe = false) => {
    const data = await api.login(username, password, rememberMe);
    if (data.success && data.token) {
      verifiedTokenRef.current = data.token;
      localStorage.setItem('tps_token', data.token);
      if (data.refreshToken) localStorage.setItem('tps_refresh_token', data.refreshToken);
      localStorage.setItem('tps_user', JSON.stringify(data.user));
      setUser(data.user);
      setToken(data.token);
      setLoading(false);
      return { success: true, user: data.user };
    }
    return { success: false, message: data.message || 'Login failed' };
  };

  const applySessionUpdate = (newToken, newUser, newRefreshToken) => {
    if (newToken) {
      verifiedTokenRef.current = newToken;
      localStorage.setItem('tps_token', newToken);
      setToken(newToken);
    }
    if (newRefreshToken) {
      localStorage.setItem('tps_refresh_token', newRefreshToken);
    }
    if (newUser) {
      localStorage.setItem('tps_user', JSON.stringify(newUser));
      setUser(newUser);
    }
  };

  const logout = async () => {
    try {
      const rt = localStorage.getItem('tps_refresh_token');
      if (token) await api.logout(rt);
    } catch {
      // ignore network error on logout
    }
    verifiedTokenRef.current = null;
    setUser(null);
    setToken(null);
    localStorage.removeItem('tps_token');
    localStorage.removeItem('tps_refresh_token');
    localStorage.removeItem('tps_user');
  };

  const hasPermission = useCallback(
    (perm) => {
      if (!user) return false;
      if (user.role === 'Super Admin') return true;
      const perms = user.permissions || [];
      return perms.includes('*') || perms.includes(perm);
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (...permsList) => {
      if (!user) return false;
      if (user.role === 'Super Admin') return true;
      const flat = permsList.flat().filter(Boolean);
      const perms = user.permissions || [];
      if (perms.includes('*')) return true;
      return flat.some((p) => perms.includes(p));
    },
    [user]
  );

  const isHrFeatureEnabled = Boolean(user?.featureFlags?.hrManagementEnabled);

  const updateUserPreferences = useCallback((uiPreferences) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, uiPreferences };
      try {
        localStorage.setItem('tps_user', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const updateUserTablePreferences = useCallback((tableKey, visibleColumns) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        tablePreferences: {
          ...(prev.tablePreferences || {}),
          [tableKey]: visibleColumns
        }
      };
      try {
        localStorage.setItem('tps_user', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        isAuthenticated: Boolean(token),
        loading,
        isHrFeatureEnabled,
        login,
        logout,
        refreshMe,
        applySessionUpdate,
        updateUserPreferences,
        updateUserTablePreferences,
        hasPermission,
        hasAnyPermission
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
