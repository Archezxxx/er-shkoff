import { Check, AlertCircle } from 'lucide-react';

/* Всплывающие уведомления (стр. 11 / 23) */
export default function Toasts({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`.trim()}
        >
          <span className="toast-icon">
            {toast.type === 'error' ? <AlertCircle size={17} /> : <Check size={17} />}
          </span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
