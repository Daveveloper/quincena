import { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';

interface FloatingActionsProps {
  onAgregarIngreso: () => void;
  onAgregarGasto: () => void;
  onAgregarAhorro: () => void;
}

export const FloatingActions = ({
  onAgregarIngreso,
  onAgregarGasto,
  onAgregarAhorro,
}: FloatingActionsProps) => {
  const [abierto, setAbierto] = useState(false);

  const handleClick = (accion: () => void) => {
    setAbierto(false);
    accion();
  };

  return (
    <div className="fixed bottom-8 right-8 z-40 flex flex-col items-center gap-3">
      {abierto && (
        <div className="flex flex-col items-center gap-2 animate-slide-up">
          <button
            onClick={() => handleClick(onAgregarIngreso)}
            className="w-12 h-12 rounded-full bg-accent text-white shadow-lg hover:bg-accent-hover transition-all duration-200 flex items-center justify-center group relative"
          >
            <TrendingUp size={20} />
            <span className="absolute right-14 bg-sidebar text-surface text-xs px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Ingreso
            </span>
          </button>
          <button
            onClick={() => handleClick(onAgregarGasto)}
            className="w-12 h-12 rounded-full bg-danger text-white shadow-lg hover:bg-danger/80 transition-all duration-200 flex items-center justify-center group relative"
          >
            <TrendingDown size={20} />
            <span className="absolute right-14 bg-sidebar text-surface text-xs px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Gasto
            </span>
          </button>
          <button
            onClick={() => handleClick(onAgregarAhorro)}
            className="w-12 h-12 rounded-full bg-text-muted text-white shadow-lg hover:bg-text-muted/80 transition-all duration-200 flex items-center justify-center group relative"
          >
            <PiggyBank size={20} />
            <span className="absolute right-14 bg-sidebar text-surface text-xs px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Ahorro
            </span>
          </button>
        </div>
      )}

      <button
        onClick={() => setAbierto((prev) => !prev)}
        className={`w-14 h-14 rounded-full bg-sidebar text-surface shadow-xl hover:bg-sidebar-hover transition-all duration-200 flex items-center justify-center ${
          abierto ? 'rotate-45' : ''
        }`}
      >
        <Plus size={28} />
      </button>
    </div>
  );
};
