import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const ThemeContext = createContext(null);

const STORAGE_KEY = 'tps_admin_theme';
const PREFS_STORAGE_KEY = 'tps_ui_preferences';

export const DEFAULT_UI_PREFERENCES = {
  appearance: 'light', // 'light' | 'dark' | 'system'
  theme: 'default', // 'default' | 'bordered' | 'semi-dark'
  navigation: 'expanded', // 'expanded' | 'collapsed'
  navbar: 'sticky', // 'sticky' | 'static' | 'hidden'
  layout: 'wide', // 'compact' | 'wide'
  direction: 'ltr' // 'ltr' | 'rtl'
};

export const ThemeProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth() || {};
  const location = useLocation();
  const isPortalRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/employee');

  const [prefs, setPrefs] = useState(() => {
    try {
      const savedPrefs = localStorage.getItem(PREFS_STORAGE_KEY);
      if (savedPrefs) {
        return { ...DEFAULT_UI_PREFERENCES, ...JSON.parse(savedPrefs) };
      }
      const savedTheme = localStorage.getItem(STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        return { ...DEFAULT_UI_PREFERENCES, appearance: savedTheme };
      }
    } catch {
      // ignore storage errors
    }
    return { ...DEFAULT_UI_PREFERENCES };
  });

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  // Sync system dark media query listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Hydrate per-user preferences when logged in
  useEffect(() => {
    if (isAuthenticated && user?.uiPreferences) {
      const merged = { ...DEFAULT_UI_PREFERENCES, ...user.uiPreferences };
      setPrefs(merged);
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
    }
  }, [isAuthenticated, user?.id]);

  const effectiveDark =
    prefs.appearance === 'dark' || (prefs.appearance === 'system' && systemDark);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
      localStorage.setItem(STORAGE_KEY, effectiveDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }

    const root = document.documentElement;
    if (isPortalRoute && effectiveDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (isPortalRoute) {
      root.setAttribute('dir', prefs.direction === 'rtl' ? 'rtl' : 'ltr');
      root.setAttribute('data-crm-theme', prefs.theme || 'default');
    } else {
      root.setAttribute('dir', 'ltr');
      root.removeAttribute('data-crm-theme');
    }
  }, [prefs, effectiveDark, isPortalRoute]);

  const savePreferencesToServer = useCallback(
    async (nextPrefs) => {
      if (!isAuthenticated) return;
      try {
        await api.updateUiPreferences(nextPrefs);
      } catch {
        // keep optimistic local state
      }
    },
    [isAuthenticated]
  );

  const updatePreference = useCallback(
    (key, value, persistRemote = true) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: value };
        if (persistRemote) savePreferencesToServer(next);
        return next;
      });
    },
    [savePreferencesToServer]
  );

  const updateAllPreferences = useCallback(
    (nextPrefs, persistRemote = true) => {
      const merged = { ...DEFAULT_UI_PREFERENCES, ...nextPrefs };
      setPrefs(merged);
      if (persistRemote) savePreferencesToServer(merged);
    },
    [savePreferencesToServer]
  );

  const resetPreferences = useCallback(() => {
    updateAllPreferences(DEFAULT_UI_PREFERENCES, true);
  }, [updateAllPreferences]);

  const setTheme = useCallback(
    (mode) => {
      updatePreference('appearance', mode === 'dark' ? 'dark' : mode === 'system' ? 'system' : 'light', true);
    },
    [updatePreference]
  );

  const toggleTheme = useCallback(() => {
    updatePreference('appearance', effectiveDark ? 'light' : 'dark', true);
  }, [effectiveDark, updatePreference]);

  return (
    <ThemeContext.Provider
      value={{
        theme: effectiveDark ? 'dark' : 'light',
        isDark: effectiveDark,
        prefs,
        setTheme,
        toggleTheme,
        updatePreference,
        updateAllPreferences,
        resetPreferences
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
