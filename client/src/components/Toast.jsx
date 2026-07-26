import React from 'react';

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const AlertIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

export default function Toast({ toasts, removeToast }) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-container">
      {toasts.map(t => {
        const Icon = t.type === 'success' ? CheckIcon : AlertIcon;
        const iconColor = t.type === 'success' ? 'var(--green)' : t.type === 'warning' ? 'var(--yellow)' : 'var(--red)';
        return (
          <div key={t.id} className={`toast ${t.type || ''}`} onClick={() => removeToast(t.id)} style={{ cursor: 'pointer' }}>
            <div style={{ width: 16, height: 16, flexShrink: 0 }}>
              <Icon style={{ stroke: iconColor }} />
            </div>
            <div className="toast-message" style={{ flex: 1 }}>{t.message}</div>
            <button
              onClick={e => { e.stopPropagation(); removeToast(t.id); }}
              style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: 15, lineHeight: 1 }}
            >×</button>
          </div>
        );
      })}
    </div>
  );
}
