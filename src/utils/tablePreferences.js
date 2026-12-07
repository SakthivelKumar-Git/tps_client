import { api } from '../services/api';

const STORAGE_PREFIX = 'tps_table_prefs_';

export function buildTableKey(tableKey, exportFilename, title) {
  const raw = tableKey || exportFilename || title || 'default-table';
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'default-table';
}

export function getTableStorageKey(userId) {
  return userId ? `${STORAGE_PREFIX}${userId}` : `${STORAGE_PREFIX}guest`;
}

/**
 * Validates saved visible column keys against the table's current columns,
 * preserving original column ordering and ensuring mandatory columns remain visible.
 */
export function resolveVisibleColumns(columns = [], savedVisible = null) {
  const allKeys = columns.map((c) => c.key).filter(Boolean);
  if (!Array.isArray(savedVisible) || savedVisible.length === 0) {
    return allKeys;
  }

  const validSet = new Set(allKeys);
  const savedSet = new Set(savedVisible.filter((k) => validSet.has(k)));

  // Ensure mandatory columns are always included
  for (const col of columns) {
    if (col.mandatory && col.key) {
      savedSet.add(col.key);
    }
  }

  const ordered = allKeys.filter((k) => savedSet.has(k));
  return ordered.length > 0 ? ordered : allKeys;
}

export function readLocalTablePrefs(userId) {
  try {
    const raw = localStorage.getItem(getTableStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeLocalTablePrefs(userId, tableKey, visibleColumns) {
  try {
    const current = readLocalTablePrefs(userId);
    const next = { ...current, [tableKey]: visibleColumns };
    localStorage.setItem(getTableStorageKey(userId), JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getSavedVisibleColumns({ user, tableKey, columns }) {
  const userId = user?.id || user?._id || null;
  const serverCols = user?.tablePreferences?.[tableKey];
  if (Array.isArray(serverCols) && serverCols.length > 0) {
    return resolveVisibleColumns(columns, serverCols);
  }
  const local = readLocalTablePrefs(userId);
  if (Array.isArray(local[tableKey]) && local[tableKey].length > 0) {
    return resolveVisibleColumns(columns, local[tableKey]);
  }
  return resolveVisibleColumns(columns, null);
}

const pendingTimers = new Map();

export function persistTableColumns({ userId, tableKey, visibleColumns, onLocalSync }) {
  writeLocalTablePrefs(userId, tableKey, visibleColumns);
  onLocalSync?.(tableKey, visibleColumns);

  if (!userId) return;
  const timerKey = `${userId}:${tableKey}`;
  if (pendingTimers.has(timerKey)) {
    clearTimeout(pendingTimers.get(timerKey));
  }
  const t = setTimeout(() => {
    pendingTimers.delete(timerKey);
    api.updateTablePreferences(tableKey, visibleColumns).catch(() => {
      // local cache already saved; ignore transient network error
    });
  }, 250);
  pendingTimers.set(timerKey, t);
}
