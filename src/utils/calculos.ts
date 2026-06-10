import type { Transaccion, Quincena, ResumenQuincena } from '../types';

function sumarPorMoneda(transacciones: Transaccion[]) {
  return transacciones.reduce(
    (acc, t) => {
      if (t.moneda === 'USD') acc.USD += t.monto;
      else acc.CRC += t.monto;
      return acc;
    },
    { USD: 0, CRC: 0 }
  );
}

export function calcularResumenQuincena(quincena: Quincena): ResumenQuincena {
  const ingresos = sumarPorMoneda(quincena.ingresos);
  const gastos = sumarPorMoneda(quincena.gastos);
  const ahorro = sumarPorMoneda(quincena.ahorro);

  const totalIngresosUSD = ingresos.USD + ingresos.CRC / quincena.tasaCambio;
  const totalIngresosCRC = ingresos.CRC + ingresos.USD * quincena.tasaCambio;

  const totalGastosUSD = gastos.USD + gastos.CRC / quincena.tasaCambio;
  const totalGastosCRC = gastos.CRC + gastos.USD * quincena.tasaCambio;

  const totalAhorroUSD = ahorro.USD + ahorro.CRC / quincena.tasaCambio;
  const totalAhorroCRC = ahorro.CRC + ahorro.USD * quincena.tasaCambio;

  return {
    totalIngresosUSD,
    totalIngresosCRC,
    totalGastosUSD,
    totalGastosCRC,
    totalAhorroUSD,
    totalAhorroCRC,
    saldoUSD: totalIngresosUSD - totalGastosUSD - totalAhorroUSD,
    saldoCRC: totalIngresosCRC - totalGastosCRC - totalAhorroCRC,
  };
}

export function obtenerAhorroAcumulado(quincenas: Quincena[]): { USD: number; CRC: number } {
  let USD = 0;
  let CRC = 0;

  for (const quincena of quincenas) {
    for (const transaccion of quincena.ahorro) {
      if (transaccion.moneda === 'USD') {
        USD += transaccion.monto;
        CRC += transaccion.monto * quincena.tasaCambio;
      } else {
        CRC += transaccion.monto;
        USD += transaccion.monto / quincena.tasaCambio;
      }
    }
  }

  return { USD, CRC };
}
