import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const ThemeContext = createContext(null);

const STORAGE_KEY_PREFIX = 'tps_ui_preferences_';
const LEGACY_STORAGE_KEY = 'tps_ui_preferences';

export const DEFAULT_UI_PREFERENCES = {
  appearance: 'light', // 'light' | 'dark' | 'system'
  theme: 'default', // 'default' | 'bordered' | 'semi-dark'
  navigation: 'expanded', // 'expanded' | 'collapsed'
  navbar: 'sticky', // 'sticky' | 'static' | 'hidden'
  layout: 'wide', // 'compact' | 'wide'
  direction: 'ltr' // 'ltr' | 'rtl'
};

function sanitizePrefs(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_UI_PREFERENCES };
  return {
    appearance: ['light', 'dark', 'system'].includes(raw.appearance) ? raw.appearance : DEFAULT_UI_PREFERENCES.appearance,
    theme: ['default', 'bordered', 'semi-dark'].includes(raw.theme) ? raw.theme : DEFAULT_UI_PREFERENCES.theme,
    navigation: ['expanded', 'collapsed'].includes(raw.navigation) ? raw.navigation : DEFAULT_UI_PREFERENCES.navigation,
    navbar: ['sticky', 'static', 'hidden'].includes(raw.navbar) ? raw.navbar : DEFAULT_UI_PREFERENCES.navbar,
    layout: ['compact', 'wide'].includes(raw.layout) ? raw.layout : DEFAULT_UI_PREFERENCES.layout,
    direction: ['ltr', 'rtl'].includes(raw.direction) ? raw.direction : DEFAULT_UI_PREFERENCES.direction
  };
}

function getStorageKey(userId) {
  return userId ? `${STORAGE_KEY_PREFIX}${userId}` : `${STORAGE_KEY_PREFIX}guest`;
}

function readLocalPrefs(userId) {
  try {
    const perUser = localStorage.getItem(getStorageKey(userId));
    if (perUser) return sanitizePrefs(JSON.parse(perUser));
    if (!userId) {
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) return sanitizePrefs(JSON.parse(legacy));
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export const ThemeProvider = ({ children }) => {
  const { user, isAuthenticated, updateUserPreferences } = useAuth() || {};
  const location = useLocation();
  const isPortalRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/employee');
  const userId = isAuthenticated ? (user?.id || user?._id || null) : null;

  const [prefs, setPrefs] = useState(() => {
    if (userId && user?.uiPreferences && Object.keys(user.uiPreferences).length > 0) {
      return sanitizePrefs(user.uiPreferences);
    }
    return readLocalPrefs(userId) || { ...DEFAULT_UI_PREFERENCES };
  });

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [saveError, setSaveError] = useState('');

  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const debounceTimerRef = useRef(null);
  const lastSavedJsonRef = useRef('');
  const hydratedUserIdRef = useRef(undefined);

  // Sync system dark media query listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Hydrate per-user preferences when user logs in, switches account, or logs out
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (!isAuthenticated || !userId) {
      if (hydratedUserIdRef.current !== null) {
        hydratedUserIdRef.current = null;
        const guestPrefs = { ...DEFAULT_UI_PREFERENCES };
        setPrefs(guestPrefs);
        lastSavedJsonRef.current = JSON.stringify(guestPrefs);
        setSaveStatus('idle');
        setSaveError('');
      }
      return;
    }

    const serverPrefs = user?.uiPreferences && Object.keys(user.uiPreferences).length > 0
      ? sanitizePrefs(user.uiPreferences)
      : null;

    // Only hydrate on user switch or initial user load (not on every local state save)
    if (hydratedUserIdRef.current !== userId) {
      hydratedUserIdRef.current = userId;
      const resolved = serverPrefs || readLocalPrefs(userId) || { ...DEFAULT_UI_PREFERENCES };
      setPrefs(resolved);
      lastSavedJsonRef.current = JSON.stringify(resolved);
      setSaveStatus('idle');
      setSaveError('');
      try {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(resolved));
      } catch {
        // ignore
      }
    }
  }, [isAuthenticated, userId, user?.uiPreferences]);

  const effectiveDark =
    prefs.appearance === 'dark' || (prefs.appearance === 'system' && systemDark);

  // Apply theme, direction, style, layout, and navbar attributes immediately before paint
  useLayoutEffect(() => {
    if (userId) {
      try {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(prefs));
      } catch {
        // ignore storage errors
      }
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
      root.setAttribute('data-crm-layout', prefs.layout || 'wide');
      root.setAttribute('data-crm-navbar', prefs.navbar || 'sticky');
    } else {
      root.setAttribute('dir', 'ltr');
      root.removeAttribute('data-crm-theme');
      root.removeAttribute('data-crm-layout');
      root.removeAttribute('data-crm-navbar');
    }
  }, [prefs, effectiveDark, isPortalRoute, userId]);

  const persistToServer = useCallback(
    async (targetPrefs) => {
      if (!isAuthenticated || !userId) {
        return { ok: true };
      }
      const clean = sanitizePrefs(targetPrefs);
      setSaveStatus('saving');
      setSaveError('');
      try {
        const res = await api.updateUiPreferences(clean);
        const saved = res?.uiPreferences && Object.keys(res.uiPreferences).length > 0
          ? sanitizePrefs(res.uiPreferences)
          : clean;
        lastSavedJsonRef.current = JSON.stringify(saved);
        updateUserPreferences?.(saved);
        try {
          localStorage.setItem(getStorageKey(userId), JSON.stringify(saved));
        } catch {
          // ignore
        }
        setSaveStatus('saved');
        return { ok: true, uiPreferences: saved };
      } catch (err) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save interface preferences.';
        setSaveStatus('error');
        setSaveError(msg);
        return { ok: false, error: msg };
      }
    },
    [isAuthenticated, userId, updateUserPreferences]
  );

  const scheduleSave = useCallback(
    (nextPrefs) => {
      if (!isAuthenticated || !userId) return;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      setSaveStatus('saving');
      setSaveError('');
      debounceTimerRef.current = setTimeout(() => {
        debounceTimerRef.current = null;
        persistToServer(nextPrefs);
      }, 250);
    },
    [isAuthenticated, userId, persistToServer]
  );

  const flushSave = useCallback(
    async (overridePrefs) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const target = sanitizePrefs(overridePrefs || prefsRef.current);
      const targetJson = JSON.stringify(target);
      if (targetJson === lastSavedJsonRef.current && saveStatus !== 'error') {
        setSaveStatus('saved');
        return { ok: true };
      }
      return persistToServer(target);
    },
    [persistToServer, saveStatus]
  );

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const updatePreference = useCallback(
    (key, value, persistRemote = true) => {
      setPrefs((prev) => {
        const next = sanitizePrefs({ ...prev, [key]: value });
        prefsRef.current = next;
        if (persistRemote) scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateAllPreferences = useCallback(
    async (nextPrefs, persistRemote = true) => {
      const merged = sanitizePrefs(nextPrefs);
      setPrefs(merged);
      prefsRef.current = merged;
      if (persistRemote) {
        return flushSave(merged);
      }
      return { ok: true };
    },
    [flushSave]
  );

  const resetPreferences = useCallback(async () => {
    return updateAllPreferences(DEFAULT_UI_PREFERENCES, true);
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
        saveStatus,
        saveError,
        setTheme,
        toggleTheme,
        updatePreference,
        updateAllPreferences,
        resetPreferences,
        flushSave
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
