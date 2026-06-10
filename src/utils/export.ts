import type { Quincena } from '../types';

export function exportarACSV(quincenas: Quincena[]): void {
  const filas: string[] = ['Quincena,Tipo,Fecha,Descripcion,Monto,Moneda'];

  for (const q of quincenas) {
    for (const t of q.ingresos) {
      filas.push(`${q.nombre},Ingreso,${t.fecha},"${t.descripcion}",${t.monto},${t.moneda}`);
    }
    for (const t of q.gastos) {
      filas.push(`${q.nombre},Gasto,${t.fecha},"${t.descripcion}",${t.monto},${t.moneda}`);
    }
    for (const t of q.ahorro) {
      filas.push(`${q.nombre},Ahorro,${t.fecha},"${t.descripcion}",${t.monto},${t.moneda}`);
    }
  }

  const blob = new Blob([filas.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `quincenas-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
