import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

/**
 * Shared portal-based Tooltip component for icon-only buttons and controls.
 * Renders via React Portal into document.body so it is never clipped by
 * table overflow containers or horizontal scroll wrappers.
 */
export default function Tooltip({
  content,
  children,
  placement = 'top',
  disabled = false,
  className = ''
}) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, actualPlacement: placement });
  const triggerRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const gap = 8;
    const preferBottom = placement === 'bottom' || rect.top < 44;
    const actualPlacement = preferBottom ? 'bottom' : 'top';
    const top = actualPlacement === 'top' ? rect.top - gap : rect.bottom + gap;
    const left = Math.min(Math.max(rect.left + rect.width / 2, 16), window.innerWidth - 16);
    setCoords({ top, left, actualPlacement });
  }, [placement]);

  useEffect(() => {
    if (!visible) return;
    updatePosition();
    const handleHide = () => setVisible(false);
    const handleKey = (e) => {
      if (e.key === 'Escape') setVisible(false);
    };
    window.addEventListener('scroll', handleHide, true);
    window.addEventListener('resize', handleHide);
    document.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('scroll', handleHide, true);
      window.removeEventListener('resize', handleHide);
      document.removeEventListener('keydown', handleKey);
    };
  }, [visible, updatePosition]);

  if (!content || disabled) {
    return children;
  }

  const show = () => {
    updatePosition();
    setVisible(true);
  };
  const hide = () => setVisible(false);

  return (
    <span
      ref={triggerRef}
      className={`inline-flex items-center ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              transform:
                coords.actualPlacement === 'top'
                  ? 'translate(-50%, -100%)'
                  : 'translate(-50%, 0)'
            }}
            className="z-[9999] pointer-events-none px-2.5 py-1 rounded-lg bg-[#0F172A] dark:bg-[#242530] text-white text-[11px] font-medium whitespace-nowrap shadow-xl border border-white/10"
          >
            {content}
          </div>,
          document.body
        )}
    </span>
  );
}
