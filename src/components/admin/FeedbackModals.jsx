import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X, Loader2 } from 'lucide-react';

const ToastContext = createContext({
  showToast: () => {},
  success: () => {},
  error: () => {},
  warning: () => {},
  info: () => {}
});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, variant = 'info', duration = 4200) => {
      if (!message) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-4), { id, message: String(message), variant }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const value = {
    showToast,
    success: (msg, dur) => showToast(msg, 'success', dur),
    error: (msg, dur) => showToast(msg, 'error', dur ?? 5500),
    warning: (msg, dur) => showToast(msg, 'warning', dur),
    info: (msg, dur) => showToast(msg, 'info', dur)
  };

  const styles = {
    success: {
      wrap: 'bg-white dark:bg-[#1D1E26] border-emerald-200 dark:border-emerald-500/30 text-[#172B45] dark:text-[#F5F6FA]',
      icon: CheckCircle2,
      iconCls: 'text-emerald-500'
    },
    error: {
      wrap: 'bg-white dark:bg-[#1D1E26] border-red-200 dark:border-red-500/30 text-[#172B45] dark:text-[#F5F6FA]',
      icon: AlertCircle,
      iconCls: 'text-red-500'
    },
    warning: {
      wrap: 'bg-white dark:bg-[#1D1E26] border-amber-200 dark:border-amber-500/30 text-[#172B45] dark:text-[#F5F6FA]',
      icon: AlertTriangle,
      iconCls: 'text-amber-500'
    },
    info: {
      wrap: 'bg-white dark:bg-[#1D1E26] border-[#E5EAF2] dark:border-[#30313D] text-[#172B45] dark:text-[#F5F6FA]',
      icon: Info,
      iconCls: 'text-[#6255F5] dark:text-[#7185FF]'
    }
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[10000] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((t) => {
          const cfg = styles[t.variant] || styles.info;
          const Icon = cfg.icon;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs transition-all ${cfg.wrap}`}
            >
              <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${cfg.iconCls}`} />
              <div className="flex-1 leading-relaxed font-medium break-words">{t.message}</div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="p-0.5 rounded-lg text-[#64748B] hover:text-[#172B45] dark:hover:text-white shrink-0"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const variantCfg = {
    danger: {
      iconBg: 'bg-red-500/10 text-red-500',
      btn: 'bg-red-500 hover:bg-red-600 text-white'
    },
    warning: {
      iconBg: 'bg-amber-500/10 text-amber-500',
      btn: 'bg-amber-500 hover:bg-amber-600 text-white'
    },
    primary: {
      iconBg: 'bg-[#6255F5]/10 text-[#6255F5] dark:text-[#7185FF]',
      btn: 'bg-[#6255F5] hover:bg-[#5245E5] text-white'
    }
  }[variant] || {
    iconBg: 'bg-red-500/10 text-red-500',
    btn: 'bg-red-500 hover:bg-red-600 text-white'
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/65 backdrop-blur-[3px]"
      onClick={() => !loading && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-[#1D1E26] border border-[#E5EAF2] dark:border-[#30313D] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${variantCfg.iconBg}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-heading font-bold text-base text-[#172B45] dark:text-[#F5F6FA]">{title}</h4>
            <p className="text-xs text-[#64748B] dark:text-[#A1A4B3] mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#E5EAF2] dark:border-[#30313D] text-xs font-semibold text-[#64748B] dark:text-[#A1A4B3] hover:bg-[#F4F7FC] dark:hover:bg-[#242530] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 ${variantCfg.btn}`}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
