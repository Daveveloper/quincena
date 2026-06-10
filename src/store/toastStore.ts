import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type TipoToast = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  mensaje: string;
  tipo: TipoToast;
}

interface ToastStore {
  toasts: Toast[];
  agregarToast: (mensaje: string, tipo: TipoToast) => void;
  eliminarToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],

  agregarToast: (mensaje, tipo) => {
    const id = uuidv4();
    set((state) => ({
      toasts: [...state.toasts, { id, mensaje, tipo }],
    }));

    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3000);
  },

  eliminarToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
