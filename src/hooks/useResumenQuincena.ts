import { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { calcularResumenQuincena } from '../utils/calculos';
import type { ResumenQuincena } from '../types';

const RESUMEN_VACIO: ResumenQuincena = {
  totalIngresosUSD: 0,
  totalIngresosCRC: 0,
  totalGastosUSD: 0,
  totalGastosCRC: 0,
  totalAhorroUSD: 0,
  totalAhorroCRC: 0,
  saldoUSD: 0,
  saldoCRC: 0,
};

export function useResumenQuincena(quincenaId: string): ResumenQuincena {
  const quincena = useStore((s) => s.quincenas.find((q) => q.id === quincenaId));

  return useMemo(
    () => quincena ? calcularResumenQuincena(quincena) : RESUMEN_VACIO,
    [quincena]
  );
}
