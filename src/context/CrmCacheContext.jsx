/**
 * CrmCacheContext — Lightweight zero-dependency SPA cache for TRUE POWER SOLUTIONS CRM.
 *
 * Provides:
 *  - useCachedQuery(key, fetcher, { staleMs, enabled }) → { data, loading, error, refetch }
 *  - usePersistedState(moduleKey, field, defaultValue) → [value, setter]  (survives tab switches)
 *  - invalidateCache(keyOrPrefix)   — force re-fetch on next access
 *  - clearAllCache()                — called on logout
 */

import React, { createContext, useContext, useRef, useCallback, useState, useEffect } from 'react';

const CrmCacheContext = createContext(null);

const DEFAULT_STALE_MS = 5 * 60 * 1000; // 5 minutes

export function CrmCacheProvider({ children }) {
  // Map of cacheKey → { data, fetchedAt, error, loading, promise }
  const cacheRef = useRef({});
  // Map of moduleKey → { field: value } for persisted UI state
  const viewStateRef = useRef({});
  // Subscribers notified when cache entries change
  const subscribersRef = useRef({});

  // ── Internal helpers ────────────────────────────────────────────────────────

  const notify = useCallback((key) => {
    const subs = subscribersRef.current[key] || [];
    subs.forEach((fn) => fn());
  }, []);

  const subscribe = useCallback((key, fn) => {
    if (!subscribersRef.current[key]) subscribersRef.current[key] = [];
    subscribersRef.current[key].push(fn);
    return () => {
      subscribersRef.current[key] = (subscribersRef.current[key] || []).filter((s) => s !== fn);
    };
  }, []);

  // ── Cache control ───────────────────────────────────────────────────────────

  const invalidateCache = useCallback((keyOrPrefix) => {
    Object.keys(cacheRef.current).forEach((k) => {
      if (k === keyOrPrefix || k.startsWith(keyOrPrefix)) {
        delete cacheRef.current[k];
        notify(k);
      }
    });
  }, [notify]);

  const clearAllCache = useCallback(() => {
    cacheRef.current = {};
    viewStateRef.current = {};
    Object.keys(subscribersRef.current).forEach((k) => notify(k));
  }, [notify]);

  // ── View state persistence ──────────────────────────────────────────────────

  const getViewState = useCallback((moduleKey, field, defaultValue) => {
    return viewStateRef.current[moduleKey]?.[field] ?? defaultValue;
  }, []);

  const setViewState = useCallback((moduleKey, field, value) => {
    if (!viewStateRef.current[moduleKey]) viewStateRef.current[moduleKey] = {};
    viewStateRef.current[moduleKey][field] = value;
  }, []);

  return (
    <CrmCacheContext.Provider value={{ cacheRef, subscribe, notify, invalidateCache, clearAllCache, getViewState, setViewState }}>
      {children}
    </CrmCacheContext.Provider>
  );
}

// ── Hook: useCachedQuery ───────────────────────────────────────────────────────

export function useCachedQuery(key, fetcher, { staleMs = DEFAULT_STALE_MS, enabled = true } = {}) {
  const ctx = useContext(CrmCacheContext);
  const [tick, setTick] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!ctx || !enabled) return;
    return ctx.subscribe(key, () => {
      if (mountedRef.current) setTick((t) => t + 1);
    });
  }, [ctx, key, enabled]);

  const run = useCallback(async (force = false) => {
    if (!ctx || !enabled) return;
    const cache = ctx.cacheRef.current;
    const entry = cache[key];
    const now = Date.now();

    if (!force && entry && !entry.error && entry.fetchedAt && (now - entry.fetchedAt) < staleMs) return;
    if (entry?.loading && entry.promise) return entry.promise;

    cache[key] = { ...(entry || {}), loading: true, error: null };
    ctx.notify(key);

    const promise = (async () => {
      try {
        const data = await fetcher();
        if (mountedRef.current) {
          ctx.cacheRef.current[key] = { data, loading: false, error: null, fetchedAt: Date.now(), promise: null };
          ctx.notify(key);
        }
      } catch (err) {
        if (mountedRef.current) {
          ctx.cacheRef.current[key] = { data: (ctx.cacheRef.current[key]?.data ?? null), loading: false, error: err?.response?.data?.message || err?.message || 'Failed to load', fetchedAt: null, promise: null };
          ctx.notify(key);
        }
      }
    })();

    if (ctx.cacheRef.current[key]) ctx.cacheRef.current[key].promise = promise;
    return promise;
  }, [ctx, key, fetcher, staleMs, enabled]);

  // Auto-fetch on mount or when key/enabled changes
  useEffect(() => {
    run();
  }, [run, key, enabled]);

  const entry = ctx?.cacheRef.current[key] || {};

  return {
    data: entry.data ?? null,
    loading: Boolean(entry.loading) || (enabled && !entry.fetchedAt && !entry.error),
    error: entry.error || null,
    refetch: () => run(true)
  };
}

// ── Hook: usePersistedState ────────────────────────────────────────────────────

export function usePersistedState(moduleKey, field, defaultValue) {
  const ctx = useContext(CrmCacheContext);

  const [value, _setValue] = useState(() => {
    return ctx?.getViewState(moduleKey, field, defaultValue) ?? defaultValue;
  });

  const setValue = useCallback((newVal) => {
    const resolved = typeof newVal === 'function' ? newVal(value) : newVal;
    ctx?.setViewState(moduleKey, field, resolved);
    _setValue(resolved);
  }, [ctx, moduleKey, field, value]);

  return [value, setValue];
}

// ── Hook: useCrmCache (direct context access) ─────────────────────────────────

export function useCrmCache() {
  return useContext(CrmCacheContext);
}
