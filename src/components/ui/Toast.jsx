import { useApp } from '../../context/AppContext';
import { CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: 'var(--success)',
  error: 'var(--danger)',
  warning: 'var(--warning)',
  info: 'var(--accent)',
};

export default function ToastContainer() {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className="flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border)',
              animation: 'toastIn 300ms ease forwards',
              minWidth: '280px',
            }}
          >
            <Icon size={18} style={{ color: colorMap[toast.type], flexShrink: 0 }} />
            <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
