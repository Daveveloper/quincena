import { useState } from 'react';
import {
  ArrowLeft,
  Trash2,
  Pencil,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Card, Button } from './ui';
import { TransaccionForm } from './TransaccionForm';
import { QuincenaForm } from './QuincenaForm';
import { Modal } from './ui/Modal';
import { FloatingActions } from './FloatingActions';
import { useStore } from '../store/useStore';
import { useResumenQuincena } from '../hooks/useResumenQuincena';
import { useToastStore } from '../store/toastStore';
import { formatoMoneda, formatearFecha } from '../utils/formatters';
import type { Moneda, Transaccion } from '../types';

interface DetalleQuincenaProps {
  quincenaId: string;
  onVolver: () => void;
}

type Seccion = 'ingresos' | 'gastos' | 'ahorro';

export const DetalleQuincena = ({ quincenaId, onVolver }: DetalleQuincenaProps) => {
  const { quincenas, agregarIngreso, agregarGasto, agregarAhorro, eliminarTransaccion, editarTransaccion, editarQuincena, eliminarQuincena } = useStore();
  const agregarToast = useToastStore((s) => s.agregarToast);
  const quincena = quincenas.find((q) => q.id === quincenaId);
  const resumen = useResumenQuincena(quincenaId);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTipo, setModalTipo] = useState<Seccion>('ingresos');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editQuincenaOpen, setEditQuincenaOpen] = useState(false);
  const [editandoTransaccion, setEditandoTransaccion] = useState<Transaccion | null>(null);
  const [seccionesAbiertas, setSeccionesAbiertas] = useState<Record<Seccion, boolean>>({
    ingresos: true,
    gastos: true,
    ahorro: true,
  });

  if (!quincena) {
    return (
      <div className="text-center py-12">
        <p className="text-text-muted">Quincena no encontrada</p>
        <Button onClick={onVolver} variant="secondary" className="mt-4">
          Volver al inicio
        </Button>
      </div>
    );
  }

  const toggleSeccion = (seccion: Seccion) => {
    setSeccionesAbiertas((prev) => ({ ...prev, [seccion]: !prev[seccion] }));
  };

  const abrirModal = (tipo: Seccion, transaccion?: Transaccion) => {
    setModalTipo(tipo);
    setEditandoTransaccion(transaccion ?? null);
    setModalOpen(true);
  };

  const handleAgregar = async (descripcion: string, monto: number, moneda: Moneda) => {
    try {
      if (editandoTransaccion) {
        await editarTransaccion(quincenaId, modalTipo, editandoTransaccion.id, { descripcion, monto, moneda });
        agregarToast('Transacción actualizada', 'success');
      } else {
        switch (modalTipo) {
          case 'ingresos':
            await agregarIngreso(quincenaId, descripcion, monto, moneda);
            break;
          case 'gastos':
            await agregarGasto(quincenaId, descripcion, monto, moneda);
            break;
          case 'ahorro':
            await agregarAhorro(quincenaId, descripcion, monto, moneda);
            break;
        }
        const etiqueta = modalTipo === 'ingresos' ? 'Ingreso' : modalTipo === 'gastos' ? 'Gasto' : 'Ahorro';
        agregarToast(`${etiqueta} agregado`, 'success');
      }
      setEditandoTransaccion(null);
      setModalOpen(false);
    } catch {
      agregarToast('Error al guardar transacción', 'error');
    }
  };

  const handleEliminar = async (tipo: Seccion, transaccionId: string) => {
    try {
      await eliminarTransaccion(quincenaId, tipo, transaccionId);
      agregarToast('Transacción eliminada', 'info');
    } catch {
      agregarToast('Error al eliminar transacción', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await eliminarQuincena(quincenaId);
      onVolver();
      agregarToast('Quincena eliminada', 'error');
    } catch {
      agregarToast('Error al eliminar quincena', 'error');
    }
  };

  const handleEditQuincena = async (nombre: string, tasaCambio: number) => {
    try {
      await editarQuincena(quincenaId, nombre, tasaCambio);
      setEditQuincenaOpen(false);
      agregarToast('Quincena actualizada', 'success');
    } catch {
      agregarToast('Error al actualizar quincena', 'error');
    }
  };

  const renderTransacciones = (
    transacciones: Transaccion[],
    tipo: Seccion,
    colorClass: string
  ) => (
    <div className="space-y-1.5">
      {transacciones.length === 0 ? (
        <p className="text-text-muted text-sm py-2">Sin registros</p>
      ) : (
        transacciones.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between p-2.5 bg-surface-hover/30 rounded-lg group hover:bg-surface-hover/50 transition-colors"
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-text">{t.descripcion}</p>
              <p className="text-xs text-text-muted">{formatearFecha(t.fecha)}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-sm font-semibold ${colorClass}`}>
                {formatoMoneda(t.monto, t.moneda)}
              </span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => abrirModal(tipo, t)}
                  className="p-1.5 text-text-muted hover:text-accent transition-colors rounded-lg hover:bg-white"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleEliminar(tipo, t.id)}
                  className="p-1.5 text-text-muted hover:text-danger transition-colors rounded-lg hover:bg-white"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <button
          onClick={onVolver}
          className="p-2 hover:bg-surface-hover rounded-xl transition-colors"
        >
          <ArrowLeft size={20} className="text-text-muted" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-text">{quincena.nombre}</h1>
            <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-accent/10 text-accent border border-accent/20">
              1 USD = {formatoMoneda(quincena.tasaCambio, 'CRC').replace('₡', '₡')}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditQuincenaOpen(true)}>
            <Pencil size={14} />
          </Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} />
          </Button>
        </div>
      </div>

      <Card className="p-5 border-savings/30 bg-savings/[0.08]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-text">Saldo Disponible</p>
            <p className={`text-3xl font-bold mt-1 ${resumen.saldoUSD >= 0 ? 'text-savings' : 'text-danger'}`}>
              {formatoMoneda(resumen.saldoUSD, 'USD')}
            </p>
            <p className={`text-sm font-medium mt-0.5 ${resumen.saldoCRC >= 0 ? 'text-savings/70' : 'text-danger/80'}`}>
              {formatoMoneda(resumen.saldoCRC, 'CRC')}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
            <TrendingUp className="text-accent" size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-text-muted">Ingresos</p>
            <p className="text-sm font-bold text-accent truncate">
              {formatoMoneda(resumen.totalIngresosUSD, 'USD')}
            </p>
            <p className="text-[10px] text-accent/60 truncate">
              {formatoMoneda(resumen.totalIngresosCRC, 'CRC')}
            </p>
          </div>
        </Card>
        <Card className="p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-danger/10 flex items-center justify-center shrink-0">
            <TrendingDown className="text-danger" size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-text-muted">Gastos</p>
            <p className="text-sm font-bold text-danger truncate">
              {formatoMoneda(resumen.totalGastosUSD, 'USD')}
            </p>
            <p className="text-[10px] text-danger/60 truncate">
              {formatoMoneda(resumen.totalGastosCRC, 'CRC')}
            </p>
          </div>
        </Card>
        <Card className="p-3 flex items-center gap-3 bg-savings/[0.08]">
          <div className="w-10 h-10 rounded-lg bg-savings/20 flex items-center justify-center shrink-0">
            <PiggyBank className="text-savings" size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-text-muted">Ahorro</p>
            <p className="text-sm font-bold text-savings truncate">
              {formatoMoneda(resumen.totalAhorroUSD, 'USD')}
            </p>
            <p className="text-[10px] text-savings/60 truncate">
              {formatoMoneda(resumen.totalAhorroCRC, 'CRC')}
            </p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="divide-y divide-muted-light/20">
          <SeccionCard
            titulo="Ingresos"
            icono={<TrendingUp size={18} className="text-accent" />}
            abierta={seccionesAbiertas.ingresos}
            onToggle={() => toggleSeccion('ingresos')}
          >
            {renderTransacciones(quincena.ingresos, 'ingresos', 'text-accent')}
          </SeccionCard>

          <SeccionCard
            titulo="Gastos"
            icono={<TrendingDown size={18} className="text-danger" />}
            abierta={seccionesAbiertas.gastos}
            onToggle={() => toggleSeccion('gastos')}
          >
            {renderTransacciones(quincena.gastos, 'gastos', 'text-danger')}
          </SeccionCard>

          <SeccionCard
            titulo="Ahorro"
            icono={<PiggyBank size={18} className="text-savings" />}
            abierta={seccionesAbiertas.ahorro}
            onToggle={() => toggleSeccion('ahorro')}
          >
            {renderTransacciones(quincena.ahorro, 'ahorro', 'text-savings')}
          </SeccionCard>
        </div>
      </Card>

      <FloatingActions
        onAgregarIngreso={() => abrirModal('ingresos')}
        onAgregarGasto={() => abrirModal('gastos')}
        onAgregarAhorro={() => abrirModal('ahorro')}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => { setEditandoTransaccion(null); setModalOpen(false); }}
        title={
          editandoTransaccion
            ? 'Editar Transacción'
            : modalTipo === 'ingresos'
            ? 'Agregar Ingreso'
            : modalTipo === 'gastos'
            ? 'Agregar Gasto'
            : 'Agregar Ahorro'
        }
      >
        <TransaccionForm
          tipo={modalTipo === 'ingresos' ? 'ingreso' : modalTipo === 'gastos' ? 'gasto' : 'ahorro'}
          onSubmit={handleAgregar}
          onCancel={() => { setEditandoTransaccion(null); setModalOpen(false); }}
          initialValues={editandoTransaccion ?? undefined}
        />
      </Modal>

      <Modal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Eliminar Quincena"
      >
        <div className="space-y-4">
          <p className="text-text-muted">
            ¿Estás seguro de eliminar <strong className="text-text">{quincena.nombre}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setConfirmDelete(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleConfirmDelete}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={editQuincenaOpen}
        onClose={() => setEditQuincenaOpen(false)}
        title="Editar Quincena"
      >
        <QuincenaForm
          onSubmit={handleEditQuincena}
          onCancel={() => setEditQuincenaOpen(false)}
          initialValues={{ nombre: quincena.nombre, tasaCambio: quincena.tasaCambio }}
        />
      </Modal>
    </div>
  );
};

interface SeccionCardProps {
  titulo: string;
  icono: React.ReactNode;
  abierta: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const SeccionCard = ({
  titulo,
  icono,
  abierta,
  onToggle,
  children
}: SeccionCardProps) => (
  <div>
    <div className="flex items-center justify-between p-4 cursor-pointer select-none" onClick={onToggle}>
      <div className="flex items-center gap-3">
        {icono}
        <span className="font-medium text-text">{titulo}</span>
      </div>
      {abierta ? (
        <ChevronUp size={18} className="text-text-muted" />
      ) : (
        <ChevronDown size={18} className="text-text-muted" />
      )}
    </div>
    {abierta && <div className="px-4 pb-4">{children}</div>}
  </div>
);
