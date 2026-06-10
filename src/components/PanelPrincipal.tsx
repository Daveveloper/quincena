import { PiggyBank, Wallet, TrendingUp, ChevronRight, Plus } from 'lucide-react';
import { Card, Button } from './ui';
import { useStore } from '../store/useStore';
import { useAhorroAcumulado } from '../hooks/useAhorroAcumulado';
import { useResumenQuincena } from '../hooks/useResumenQuincena';
import { formatoMoneda } from '../utils/formatters';

interface PanelPrincipalProps {
  onNuevaQuincena: () => void;
  onVerQuincena: (id: string) => void;
}

export const PanelPrincipal = ({ onNuevaQuincena, onVerQuincena }: PanelPrincipalProps) => {
  const quincenas = useStore((s) => s.quincenas);
  const ahorroAcumulado = useAhorroAcumulado();

  const quincenaActual = quincenas[0];
  const resumenActual = useResumenQuincena(quincenaActual?.id ?? '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Panel</h1>
          <p className="text-sm text-text-muted mt-0.5">{quincenas.length} quincena(s) registradas</p>
        </div>
        <Button onClick={onNuevaQuincena} className="gap-2">
          <Plus size={18} />
          Nueva Quincena
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Card className="p-5 border-savings/30 bg-savings/[0.08]">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-lg bg-savings/15">
              <PiggyBank className="text-savings" size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-text">Ahorro Acumulado</p>
              <p className="text-xs text-text-muted">Total de todas las quincenas</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-2xl font-bold text-savings">
              {formatoMoneda(ahorroAcumulado.USD, 'USD')}
            </p>
            <p className="text-lg font-semibold text-savings/70">
              {formatoMoneda(ahorroAcumulado.CRC, 'CRC')}
            </p>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-lg bg-accent/10">
              <Wallet className="text-accent" size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-text">Quincena Actual</p>
              <p className="text-xs text-text-muted">
                {quincenaActual?.nombre || 'Sin quincena activa'}
              </p>
            </div>
          </div>
          {quincenaActual ? (
            <div className="space-y-1.5">
              <p className={`text-2xl font-bold ${resumenActual.saldoUSD >= 0 ? 'text-accent' : 'text-danger'}`}>
                {formatoMoneda(resumenActual.saldoUSD, 'USD')}
              </p>
              <p className="text-lg font-semibold text-text-muted">
                {formatoMoneda(resumenActual.saldoCRC, 'CRC')}
              </p>
            </div>
          ) : (
            <p className="text-text-muted text-sm">Crea una quincena para comenzar</p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-lg bg-accent/10">
              <TrendingUp className="text-accent" size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-text">Resumen Actual</p>
              <p className="text-xs text-text-muted">Ingresos - Gastos - Ahorro</p>
            </div>
          </div>
          {quincenaActual ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-start">
                <span className="text-text-muted">Ingresos:</span>
                <div className="text-right">
                  <p className="font-medium text-accent">
                    {formatoMoneda(resumenActual.totalIngresosUSD, 'USD')}
                  </p>
                  <p className="text-[11px] text-accent/60">
                    {formatoMoneda(resumenActual.totalIngresosCRC, 'CRC')}
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-text-muted">Gastos:</span>
                <div className="text-right">
                  <p className="font-medium text-danger">
                    -{formatoMoneda(resumenActual.totalGastosUSD, 'USD')}
                  </p>
                  <p className="text-[11px] text-danger/60">
                    -{formatoMoneda(resumenActual.totalGastosCRC, 'CRC')}
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-text-muted">Ahorro:</span>
                <div className="text-right">
                  <p className="font-medium text-savings">
                    -{formatoMoneda(resumenActual.totalAhorroUSD, 'USD')}
                  </p>
                  <p className="text-[11px] text-savings/60">
                    -{formatoMoneda(resumenActual.totalAhorroCRC, 'CRC')}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-text-muted text-sm">Sin datos</p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text">Quincenas</h2>
          <span className="text-xs text-text-muted">{quincenas.length} total</span>
        </div>

        {quincenas.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
              <Wallet className="text-accent" size={24} />
            </div>
            <p className="text-text-muted mb-1">No hay quincenas creadas</p>
            <p className="text-xs text-text-muted/60 mb-4">Crea tu primera quincena para empezar</p>
            <Button onClick={onNuevaQuincena} variant="secondary">
              Crear tu primera quincena
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {quincenas.map((quincena) => (
              <button
                key={quincena.id}
                onClick={() => onVerQuincena(quincena.id)}
                className="w-full flex items-center justify-between p-3.5 bg-surface-hover/40 hover:bg-surface-hover rounded-xl transition-all duration-200 text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Wallet className="text-accent" size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-text">{quincena.nombre}</p>
                    <p className="text-xs text-text-muted">
                      {quincena.ingresos.length + quincena.gastos.length + quincena.ahorro.length} transacciones
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-text-muted group-hover:text-text transition-colors" />
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
