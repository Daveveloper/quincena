export type Moneda = 'USD' | 'CRC';

export interface Transaccion {
  id: string;
  descripcion: string;
  monto: number;
  moneda: Moneda;
  fecha: string;
}

export interface Quincena {
  id: string;
  nombre: string;
  tasaCambio: number;
  ingresos: Transaccion[];
  gastos: Transaccion[];
  ahorro: Transaccion[];
  createdAt: string;
}

export interface AppState {
  quincenas: Quincena[];
  quincenaActualId: string | null;
}

export interface DatosTransaccion {
  descripcion: string;
  monto: number;
  moneda: Moneda;
}

export interface ResumenQuincena {
  totalIngresosUSD: number;
  totalIngresosCRC: number;
  totalGastosUSD: number;
  totalGastosCRC: number;
  totalAhorroUSD: number;
  totalAhorroCRC: number;
  saldoUSD: number;
  saldoCRC: number;
}
