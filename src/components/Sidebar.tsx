import { LayoutDashboard, Download, Settings, Plus, ChevronRight, LogOut } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useToastStore } from '../store/toastStore';
import { exportarACSV } from '../utils/export';

interface SidebarProps {
  vistaActual: 'panel' | 'quincena';
  onNavigatePanel: () => void;
  onNuevaQuincena: () => void;
  onConfiguracion: () => void;
}

export const Sidebar = ({
  vistaActual,
  onNavigatePanel,
  onNuevaQuincena,
  onConfiguracion,
}: SidebarProps) => {
  const quincenas = useStore((s) => s.quincenas);
  const signOut = useStore((s) => s.signOut);
  const agregarToast = useToastStore((s) => s.agregarToast);

  const handleLogout = async () => {
    await signOut();
    agregarToast('Sesión cerrada', 'info');
  };

  return (
    <aside className="w-64 h-full bg-sidebar flex flex-col shrink-0 select-none">
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
            <span className="text-accent font-bold text-sm">Q</span>
          </div>
          <div>
            <h1 className="text-surface font-semibold text-sm tracking-wide">Quincena</h1>
            <p className="text-muted-light/60 text-[10px]">Control Financiero</p>
          </div>
        </div>
      </div>

      <div className="h-px bg-muted-light/20 mx-5" />

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <button
          onClick={onNavigatePanel}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left ${
            vistaActual === 'panel'
              ? 'bg-accent/15 text-accent font-medium'
              : 'text-muted-light hover:bg-sidebar-hover/30 hover:text-surface'
          }`}
        >
          <LayoutDashboard size={18} />
          <span>Panel</span>
          {vistaActual === 'panel' && (
            <ChevronRight size={14} className="ml-auto text-accent" />
          )}
        </button>

        <div className="h-px bg-muted-light/10 mx-2 my-3" />

        <p className="px-3 text-[10px] uppercase tracking-widest text-muted-light/40 font-medium">
          Acciones
        </p>

        <button
          onClick={onNuevaQuincena}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left text-muted-light hover:bg-sidebar-hover/30 hover:text-surface"
        >
          <div className="w-[18px] h-[18px] rounded border border-dashed border-muted-light/50 flex items-center justify-center">
            <Plus size={12} />
          </div>
          <span>Nueva Quincena</span>
        </button>

        <button
          onClick={() => exportarACSV(quincenas)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left text-muted-light hover:bg-sidebar-hover/30 hover:text-surface"
        >
          <Download size={18} />
          <span>Exportar CSV</span>
        </button>

        <div className="h-px bg-muted-light/10 mx-2 my-3" />

        <button
          onClick={onConfiguracion}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left text-muted-light hover:bg-sidebar-hover/30 hover:text-surface"
        >
          <Settings size={18} />
          <span>Configuración</span>
        </button>
      </nav>

      <div className="px-3 py-4 space-y-1 border-t border-muted-light/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left text-muted-light hover:bg-sidebar-hover/30 hover:text-surface"
        >
          <LogOut size={18} />
          <span>Cerrar sesión</span>
        </button>
        <p className="px-3 text-[10px] text-muted-light/30">Quincena App v1.0</p>
      </div>
    </aside>
  );
};
