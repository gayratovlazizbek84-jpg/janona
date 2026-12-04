import React from 'react';
import Icon from './Icon';

const ICON_BY_TYPE = {
  success: 'check',
  error: 'alert',
  warning: 'alert',
  info: 'services'
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type || 'info'}`}>
          <div className="toast-icon">
            <Icon name={ICON_BY_TYPE[toast.type] || 'services'} size={18} />
          </div>
          <div className="toast-content">
            {toast.title && <div className="toast-title">{toast.title}</div>}
            <div className="toast-message">{toast.message}</div>
          </div>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '2px', borderRadius: '6px' }}
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
