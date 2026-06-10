import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';
import type { TipoToast } from '../../store/toastStore';

const iconos: Record<TipoToast, React.ReactNode> = {
  success: <CheckCircle size={18} className="text-accent" />,
  error: <XCircle size={18} className="text-danger" />,
  info: <Info size={18} className="text-text-muted" />,
};

const estilos: Record<TipoToast, string> = {
  success: 'border-l-accent',
  error: 'border-l-danger',
  info: 'border-l-muted-light',
};

export const Toast = () => {
  const { toasts, eliminarToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-8 left-8 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 bg-white border border-muted-light/30 border-l-4 ${estilos[toast.tipo]} rounded-lg shadow-lg px-4 py-3 animate-slide-up`}
        >
          {iconos[toast.tipo]}
          <p className="text-sm text-text flex-1">{toast.mensaje}</p>
          <button
            onClick={() => eliminarToast(toast.id)}
            className="p-1 text-text-muted hover:text-text transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
