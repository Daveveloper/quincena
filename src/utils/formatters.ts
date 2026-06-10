import type { Moneda } from '../types';

export const formatoMoneda = (monto: number, moneda: Moneda): string => {
  const simbolo = moneda === 'USD' ? '$' : '₡';
  const decimales = moneda === 'USD' ? 2 : 0;
  
  return `${simbolo}${monto.toLocaleString('es-CR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })}`;
};

export const formatearFecha = (fechaISO: string): string => {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-CR', {
    day: '2-digit',
    month: 'short',
  });
};
