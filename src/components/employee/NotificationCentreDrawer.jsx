import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bell,
  CheckCheck,
  Check,
  Mail,
  Trash2,
  ExternalLink,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../admin/FeedbackModals';
import { handleNotificationNavigation } from '../../utils/notificationNav';

const CATEGORY_FILTERS = [
  { key: 'all', label: 'All Categories' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'followups', label: 'Follow-ups' },
  { key: 'services', label: 'Services' },
  { key: 'amc_warranty', label: 'AMC & Warranty' },
  { key: 'leave_expenses', label: 'Leave & Expenses' },
  { key: 'system', label: 'System' },
];

export function getNotificationCategory(n) {
  const type = (n?.type || '').toLowerCase();
  const model = (n?.relatedModel || '').toLowerCase();
  if (type.includes('follow') || model === 'followup') {
    return { key: 'followups', label: 'Follow-up' };
  }
  if (
    type.includes('service') ||
    type.includes('booking') ||
    type.includes('appointment') ||
    model.includes('service')
  ) {
    return { key: 'services', label: 'Service' };
  }
  if (type.includes('amc') || model === 'amccontract') {
    return { key: 'amc_warranty', label: 'AMC' };
  }
  if (type.includes('warranty') || model === 'warranty') {
    return { key: 'amc_warranty', label: 'Warranty' };
  }
  if (type.includes('leave') || model === 'leave') {
    return { key: 'leave_expenses', label: 'Leave' };
  }
  if (type.includes('expense') || model === 'expense') {
    return { key: 'leave_expenses', label: 'Expense' };
  }
  if (
    type.includes('attendance') ||
    type.includes('payroll') ||
    type.includes('payslip') ||
    model === 'attendance'
  ) {
    return { key: 'attendance', label: 'Attendance' };
  }
  return { key: 'system', label: n?.type || 'System' };
}

function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationCentreDrawer({
  isOpen,
  onClose,
  notifications,
  setNotifications,
  unreadCount,
  setUnreadCount,
  loading,
  onRefresh,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { hasAnyPermission } = useAuth();
  const toast = useToast();

  const [readFilter, setReadFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [confirmMode, setConfirmMode] = useState(null); // null | 'clear-read' | 'clear-all'
  const [busy, setBusy] = useState(false);

  const readCount = useMemo(
    () => notifications.filter((n) => n.isRead).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === 'unread' && n.isRead) return false;
      if (readFilter === 'read' && !n.isRead) return false;
      if (categoryFilter !== 'all') {
        const cat = getNotificationCategory(n);
        if (cat.key !== categoryFilter) return false;
      }
      return true;
    });
  }, [notifications, readFilter, categoryFilter]);

  const syncUnread = (list) => {
    const count = list.filter((n) => !n.isRead).length;
    setUnreadCount(count);
  };

  const handleItemClick = async (n) => {
    const id = n.id || n._id;
    onClose();
    await handleNotificationNavigation(n, {
      pathname: location.pathname,
      navigate,
      hasAnyPermission,
      toast,
      onMarkedRead: (markedId) => {
        setNotifications((prev) => {
          const next = prev.map((x) =>
            (x.id || x._id) === markedId ? { ...x, isRead: true } : x
          );
          syncUnread(next);
          return next;
        });
      },
    });
    if (!n.isRead && id) {
      setNotifications((prev) => {
        const next = prev.map((x) =>
          (x.id || x._id) === id ? { ...x, isRead: true } : x
        );
        syncUnread(next);
        return next;
      });
    }
  };

  const handleToggleRead = async (e, n) => {
    e.stopPropagation();
    const id = n.id || n._id;
    if (!id) return;
    const nextRead = !n.isRead;
    setNotifications((prev) => {
      const next = prev.map((x) =>
        (x.id || x._id) === id ? { ...x, isRead: nextRead } : x
      );
      syncUnread(next);
      return next;
    });
    try {
      if (nextRead) {
        await api.markNotificationRead(id);
      } else {
        await api.markNotificationUnread(id);
      }
    } catch {
      toast?.error?.('Unable to update notification status');
      onRefresh?.();
    }
  };

  const handleClearOne = async (e, n) => {
    e.stopPropagation();
    const id = n.id || n._id;
    if (!id) return;
    setNotifications((prev) => {
      const next = prev.filter((x) => (x.id || x._id) !== id);
      syncUnread(next);
      return next;
    });
    try {
      await api.clearNotification(id);
    } catch {
      toast?.error?.('Unable to clear notification');
      onRefresh?.();
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || busy) return;
    setBusy(true);
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((x) => ({ ...x, isRead: true })));
      setUnreadCount(0);
      toast?.success?.('All notifications marked as read');
    } catch {
      toast?.error?.('Failed to mark all as read');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmClear = async () => {
    if (!confirmMode || busy) return;
    setBusy(true);
    try {
      if (confirmMode === 'clear-read') {
        await api.clearReadNotifications();
        setNotifications((prev) => {
          const next = prev.filter((x) => !x.isRead);
          syncUnread(next);
          return next;
        });
        toast?.success?.('Read notifications cleared');
      } else if (confirmMode === 'clear-all') {
        await api.clearAllNotifications();
        setNotifications([]);
        setUnreadCount(0);
        toast?.success?.('All notifications cleared');
      }
      setConfirmMode(null);
    } catch {
      toast?.error?.('Unable to clear notifications');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative z-10 w-full sm:w-[440px] max-w-full h-full flex flex-col bg-white dark:bg-[#121219] border-s border-[#E5EAF2] dark:border-white/[0.08] shadow-2xl overflow-hidden"
            aria-label="Notification Centre"
          >
            {/* Drawer Header */}
            <div className="shrink-0 px-4 sm:px-5 py-4 border-b border-[#E5EAF2] dark:border-white/[0.08] flex items-center justify-between gap-3 bg-white/95 dark:bg-[#16161F]/95">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8C1D40] to-[#E15B64] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading font-bold text-sm sm:text-base text-[#0E1E2E] dark:text-white flex items-center gap-2">
                    <span>Notification Centre</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#9E1B42]/15 text-[#9E1B42] dark:bg-[#E15B64]/20 dark:text-[#F28C97]">
                        {unreadCount} unread
                      </span>
                    )}
                  </h2>
                  <p className="text-[11px] text-[#64748B] dark:text-white/55 truncate">
                    Alerts, follow-ups, services &amp; HR updates
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={loading}
                  title="Refresh notifications"
                  className="p-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] text-[#526277] dark:text-white/70 hover:text-[#9E1B42] dark:hover:text-[#E15B64] hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notifications"
                  className="p-2 rounded-xl border border-[#E5EAF2] dark:border-white/[0.08] text-[#526277] dark:text-white/70 hover:text-[#0E1E2E] dark:hover:text-white hover:bg-[#F4F7FC] dark:hover:bg-white/[0.06] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Read/Unread Tabs + Bulk Actions */}
            <div className="shrink-0 px-4 sm:px-5 pt-3 pb-2.5 border-b border-[#E5EAF2] dark:border-white/[0.08] space-y-2.5 bg-[#F9FBFE] dark:bg-white/[0.02]">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-xl bg-[#EEF2F7] dark:bg-white/[0.06] text-xs">
                  {[
                    { key: 'all', label: `All (${notifications.length})` },
                    { key: 'unread', label: `Unread (${unreadCount})` },
                    { key: 'read', label: `Read (${readCount})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setReadFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                        readFilter === tab.key
                          ? 'bg-gradient-to-r from-[#8C1D40] to-[#B11E4D] text-white shadow-sm'
                          : 'text-[#526277] dark:text-white/65 hover:text-[#0E1E2E] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={unreadCount === 0 || busy}
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-[#9E1B42] dark:text-[#E15B64] hover:bg-[#9E1B42]/10 disabled:opacity-40 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategoryFilter(cat.key)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      categoryFilter === cat.key
                        ? 'bg-[#9E1B42] border-[#9E1B42] text-white'
                        : 'bg-white dark:bg-white/[0.04] border-[#E5EAF2] dark:border-white/[0.08] text-[#526277] dark:text-white/70 hover:border-[#9E1B42]/40'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Clear Read / Clear All Bar */}
              {notifications.length > 0 && (
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <button
                    type="button"
                    disabled={readCount === 0 || busy}
                    onClick={() => setConfirmMode('clear-read')}
                    className="text-[#526277] dark:text-white/60 hover:text-[#9E1B42] dark:hover:text-[#E15B64] font-medium disabled:opacity-40 transition-colors"
                  >
                    Clear Read ({readCount})
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmMode('clear-all')}
                    className="text-rose-600 dark:text-rose-400 hover:underline font-semibold disabled:opacity-40"
                  >
                    Clear All Notifications
                  </button>
                </div>
              )}

              {/* Inline Confirmation Banner */}
              {confirmMode && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {confirmMode === 'clear-all'
                        ? 'Clear all notifications? Original records stay safe.'
                        : 'Clear all read notifications?'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmMode(null)}
                      className="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-500/40 text-[11px] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConfirmClear}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold"
                    >
                      {busy ? 'Clearing...' : 'Confirm'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Independent Scrolling Notification List */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-2.5">
              {loading && notifications.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#64748B] dark:text-white/55">
                  Loading notifications...
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#F4F7FC] dark:bg-white/[0.05] flex items-center justify-center mx-auto text-[#9E1B42] dark:text-[#E15B64]">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#0E1E2E] dark:text-white">
                    No notifications to show
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-white/50">
                    {readFilter !== 'all' || categoryFilter !== 'all'
                      ? 'Try switching filters to view other alerts.'
                      : 'You are all caught up!'}
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {filteredNotifications.map((n) => {
                    const id = n.id || n._id;
                    const cat = getNotificationCategory(n);
                    return (
                      <motion.div
                        key={id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        onClick={() => handleItemClick(n)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleItemClick(n);
                          }
                        }}
                        className={`group p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          !n.isRead
                            ? 'bg-[#9E1B42]/[0.04] dark:bg-[#9E1B42]/10 border-[#9E1B42]/30 dark:border-[#E15B64]/35 hover:border-[#9E1B42]/60'
                            : 'bg-[#F9FBFE] dark:bg-white/[0.03] border-[#E5EAF2] dark:border-white/[0.07] opacity-85 hover:opacity-100 hover:border-[#9E1B42]/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {!n.isRead && (
                              <span
                                className="w-2 h-2 rounded-full bg-[#9E1B42] dark:bg-[#E15B64] shrink-0"
                                title="Unread"
                              />
                            )}
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#9E1B42]/10 text-[#9E1B42] dark:bg-[#E15B64]/15 dark:text-[#F28C97] shrink-0">
                              {cat.label}
                            </span>
                            <span className="text-[10px] text-[#64748B] dark:text-white/45 inline-flex items-center gap-1 truncate">
                              <Clock className="w-3 h-3 shrink-0" />
                              {formatDateTime(n.createdAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleToggleRead(e, n)}
                              title={n.isRead ? 'Mark as unread' : 'Mark as read'}
                              aria-label={n.isRead ? 'Mark as unread' : 'Mark as read'}
                              className="p-1.5 rounded-lg text-[#526277] dark:text-white/60 hover:text-[#9E1B42] dark:hover:text-[#E15B64] hover:bg-white dark:hover:bg-white/[0.08] transition-colors"
                            >
                              {n.isRead ? (
                                <Mail className="w-3.5 h-3.5" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleClearOne(e, n)}
                              title="Clear notification"
                              aria-label="Clear notification"
                              className="p-1.5 rounded-lg text-[#526277] dark:text-white/60 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-white/[0.08] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-1.5 space-y-0.5">
                          <div className="text-xs font-bold text-[#0E1E2E] dark:text-white leading-snug">
                            {n.title}
                          </div>
                          <p className="text-[11px] text-[#526277] dark:text-white/65 leading-relaxed line-clamp-2">
                            {n.message}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="shrink-0 px-4 sm:px-5 py-3 border-t border-[#E5EAF2] dark:border-white/[0.08] bg-white/95 dark:bg-[#16161F]/95 flex items-center justify-between">
              <Link
                to="/employee/follow-ups"
                onClick={onClose}
                className="text-xs font-semibold text-[#526277] dark:text-white/70 hover:text-[#9E1B42] dark:hover:text-[#E15B64] transition-colors"
              >
                Open Follow-ups
              </Link>
              <Link
                to="/employee/notifications"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E1B42] dark:text-[#E15B64] hover:underline"
              >
                <span>Notification Settings</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
