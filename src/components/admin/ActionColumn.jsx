import React from 'react';
import {
  Eye,
  Edit3,
  Trash2,
  MoreHorizontal,
  Calendar,
  Check,
  X,
  RefreshCw,
  History
} from 'lucide-react';
import Tooltip from '../common/Tooltip';

const STANDARD_TOOLTIP_MAP = {
  view: 'View Details',
  'view details': 'View Details',
  edit: 'Edit',
  delete: 'Delete',
  more: 'More Actions',
  'more actions': 'More Actions',
  schedule: 'Schedule / Booking',
  booking: 'Schedule / Booking',
  'convert to booking': 'Schedule / Booking',
  'schedule follow-up': 'Schedule / Booking',
  approve: 'Approve / Complete',
  complete: 'Approve / Complete',
  'complete & log service': 'Approve / Complete',
  'mark completed': 'Approve / Complete',
  reject: 'Reject',
  renew: 'Renew',
  'renew 1 year': 'Renew',
  history: 'View History',
  'dealer history': 'View History',
  'audit history': 'View History',
  'view history': 'View History',
  'move up': 'Move Up',
  'move down': 'Move Down'
};

export function resolveActionTooltip(action) {
  if (action?.tooltip) return action.tooltip;
  const key = String(action?.label || '').trim().toLowerCase();
  return STANDARD_TOOLTIP_MAP[key] || action?.label || 'Action';
}

export function resolveActionIcon(action) {
  if (action?.icon) return action.icon;
  const key = String(action?.label || '').trim().toLowerCase();
  if (key.includes('renew')) return RefreshCw;
  if (key.includes('history')) return History;
  if (key.includes('schedule') || key.includes('booking')) return Calendar;
  if (key.includes('approve') || key.includes('complete')) return Check;
  if (key.includes('reject')) return X;
  if (key.includes('delete')) return Trash2;
  return Check;
}

export function ActionButton({
  icon: Icon,
  label,
  tooltip,
  onClick,
  variant = 'default',
  className = ''
}) {
  const tip = tooltip || label;
  const variantCls =
    variant === 'danger'
      ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15'
      : variant === 'primary'
        ? 'text-[#0757C8] dark:text-[#7185FF] hover:bg-[#0757C8]/10 dark:hover:bg-[#7185FF]/15'
        : variant === 'success'
          ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/15'
          : variant === 'warning'
            ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/15'
            : 'text-[#6255F5] dark:text-[#7185FF] hover:bg-[#6255F5]/10 dark:hover:bg-[#7185FF]/15';

  return (
    <Tooltip content={tip}>
      <button
        type="button"
        onClick={onClick}
        aria-label={label || tip}
        className={`p-1.5 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6255F5]/50 ${variantCls} ${className}`}
      >
        <Icon className="w-4 h-4" />
      </button>
    </Tooltip>
  );
}

export function ActionMenu({
  actions = [],
  onDelete,
  row,
  isOpen,
  menuPos,
  onToggle,
  onClose
}) {
  const hasItems = actions.length > 0 || Boolean(onDelete);
  if (!hasItems) return null;

  return (
    <>
      <Tooltip content="More Actions">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label="More Actions"
          onClick={onToggle}
          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#A1A4B3] hover:text-[#172B45] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#242530] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6255F5]/50"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </Tooltip>

      {isOpen && (
        <div
          role="menu"
          style={{
            position: 'fixed',
            top: menuPos.top,
            bottom: menuPos.bottom,
            right: menuPos.right,
            left: menuPos.left
          }}
          className="w-48 max-h-72 overflow-y-auto bg-white dark:bg-[#242530] border border-[#E5EAF2] dark:border-[#30313D] rounded-xl shadow-2xl py-1.5 z-[9990] text-start"
        >
          {actions.map((act, i) => {
            const Icon = resolveActionIcon(act);
            return (
              <button
                key={act.key || act.label || i}
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  act.onClick(row);
                }}
                className="w-full px-3.5 py-2 text-xs font-medium text-[#172B45] dark:text-[#F5F6FA] hover:bg-[#F4F7FC] dark:hover:bg-[#1D1E26] flex items-center gap-2.5 transition-colors"
              >
                <Icon className="w-4 h-4 text-[#6255F5] dark:text-[#7185FF] shrink-0" />
                <span className="truncate">{act.label}</span>
              </button>
            );
          })}

          {onDelete && (
            <div className={actions.length > 0 ? 'border-t border-[#E5EAF2] dark:border-[#30313D] mt-1 pt-1' : ''}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onClose();
                  onDelete(row);
                }}
                className="w-full px-3.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2.5 transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/**
 * Standardized Actions cell:
 * - View (Eye) and Edit (Edit3) always render directly in the Actions column.
 * - Action-Count Rule:
 *   - If additional actions (extraRowActions + Delete) <= 2, display all directly in the Actions column and hide the 3-dot menu.
 *   - If additional actions > 2, display the 3-dot ActionMenu for secondary actions.
 */
export default function ActionColumn({
  row,
  onView,
  onEdit,
  onDelete,
  extraRowActions = [],
  isMenuOpen,
  menuPos,
  onToggleMenu,
  onCloseMenu
}) {
  const visibleExtraActions = extraRowActions.filter((act) =>
    typeof act.show === 'function' ? act.show(row) : true
  );
  const totalAdditionalCount = visibleExtraActions.length + (onDelete ? 1 : 0);
  const useThreeDotMenu = totalAdditionalCount > 2;

  return (
    <td className="py-3.5 px-4 text-end whitespace-nowrap" data-row-menu>
      <div className="inline-flex items-center justify-end gap-1 relative">
        {onView && (
          <ActionButton
            icon={Eye}
            label="View Details"
            tooltip="View Details"
            variant="primary"
            onClick={() => onView(row)}
          />
        )}
        {onEdit && (
          <ActionButton
            icon={Edit3}
            label="Edit"
            tooltip="Edit"
            variant="default"
            onClick={() => onEdit(row)}
          />
        )}

        {!useThreeDotMenu ? (
          <>
            {visibleExtraActions.map((act, i) => {
              const Icon = resolveActionIcon(act);
              const tip = resolveActionTooltip(act);
              const variant =
                act.variant ||
                (String(act.label || '').toLowerCase().includes('reject')
                  ? 'danger'
                  : String(act.label || '').toLowerCase().includes('complete') ||
                      String(act.label || '').toLowerCase().includes('approve') ||
                      String(act.label || '').toLowerCase().includes('renew')
                    ? 'success'
                    : 'default');
              return (
                <ActionButton
                  key={act.key || act.label || i}
                  icon={Icon}
                  label={act.label}
                  tooltip={tip}
                  variant={variant}
                  onClick={() => act.onClick(row)}
                />
              );
            })}
            {onDelete && (
              <ActionButton
                icon={Trash2}
                label="Delete"
                tooltip="Delete"
                variant="danger"
                onClick={() => onDelete(row)}
              />
            )}
          </>
        ) : (
          <ActionMenu
            actions={visibleExtraActions}
            onDelete={onDelete}
            row={row}
            isOpen={isMenuOpen}
            menuPos={menuPos}
            onToggle={onToggleMenu}
            onClose={onCloseMenu}
          />
        )}
      </div>
    </td>
  );
}
