// AlertSlide.jsx - Slide-in alert / toast
// Self-contained alert that slides in from the top using `animate-slide-down`
// and auto-dismisses after `duration` ms (or when dismissed manually).
// `type` drives the color: success | error | warning | info.
// Pages control visibility via the `show` prop; position the component in a
// fixed container (e.g. top-right) from the parent.

import { useEffect, useState } from 'react';

const TYPE_STYLES = {
  success: 'bg-success-container text-on-success-container border border-success/30',
  error: 'bg-error-container text-on-error-container border border-error/30',
  warning: 'bg-warning-container text-on-warning-container border border-warning/30',
  info: 'bg-surface-container border border-outline-variant text-on-surface',
};

const TYPE_ICONS = {
  success: 'check_circle',
  error: 'error_outline',
  warning: 'warning',
  info: 'info',
};

export function AlertSlide({
  show = true,
  onClose,
  message,
  type = 'success',
  duration = 4000,
  title,
}) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    setVisible(show);
    if (!show || !duration) return;
    const id = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(id);
  }, [show, duration, onClose]);

  if (!visible) return null;

  const style = TYPE_STYLES[type] || TYPE_STYLES.info;
  const icon = TYPE_ICONS[type] || TYPE_ICONS.info;

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`animate-slide-down flex items-start gap-3 rounded-md border p-gutter-md shadow-lg font-body text-sm ${style}`}
    >
      <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
        {icon}
      </span>
      <div className="flex flex-col gap-0.5 leading-tight">
        {title && <strong className="font-label text-sm">{title}</strong>}
        <span className="text-body-sm">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            setVisible(false);
            onClose();
          }}
          className="ml-auto p-1 rounded hover:bg-surface-container-low transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            close
          </span>
        </button>
      )}
    </div>
  );
}

export default AlertSlide;
