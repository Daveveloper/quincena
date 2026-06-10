import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase';
import type { Quincena, Transaccion, Moneda, DatosTransaccion } from '../types';
import type { User } from '@supabase/supabase-js';

type Seccion = 'ingresos' | 'gastos' | 'ahorro';

const TIPO_MAP: Record<Seccion, string> = {
  ingresos: 'ingreso',
  gastos: 'gasto',
  ahorro: 'ahorro',
};

function buildQuincena(row: { id: string; nombre: string; tasa_cambio: number; created_at: string }): Quincena {
  return {
    id: row.id,
    nombre: row.nombre,
    tasaCambio: row.tasa_cambio,
    createdAt: row.created_at,
    ingresos: [],
    gastos: [],
    ahorro: [],
  };
}

interface TransaccionRow {
  id: string;
  tipo: string;
  descripcion: string;
  monto: number;
  moneda: Moneda;
  fecha: string;
}

function addTransaccionRows(quincena: Quincena, rows: TransaccionRow[]) {
  for (const r of rows) {
    const t: Transaccion = { id: r.id, descripcion: r.descripcion, monto: r.monto, moneda: r.moneda, fecha: r.fecha };
    if (r.tipo === 'ingreso') quincena.ingresos.push(t);
    else if (r.tipo === 'gasto') quincena.gastos.push(t);
    else quincena.ahorro.push(t);
  }
}

interface AppStore {
  quincenas: Quincena[];
  quincenaActualId: string | null;
  tasaCambioPorDefecto: number;
  user: User | null;
  loading: boolean;

  setUser: (user: User | null) => void;
  syncFromSupabase: () => Promise<void>;
  signOut: () => Promise<void>;

  crearQuincena: (nombre: string, tasaCambio: number) => Promise<string>;
  eliminarQuincena: (id: string) => Promise<void>;
  seleccionarQuincena: (id: string | null) => void;

  agregarTransaccion: (quincenaId: string, tipo: Seccion, descripcion: string, monto: number, moneda: Moneda) => Promise<void>;
  agregarIngreso: (quincenaId: string, descripcion: string, monto: number, moneda: Moneda) => Promise<void>;
  agregarGasto: (quincenaId: string, descripcion: string, monto: number, moneda: Moneda) => Promise<void>;
  agregarAhorro: (quincenaId: string, descripcion: string, monto: number, moneda: Moneda) => Promise<void>;

  eliminarTransaccion: (quincenaId: string, tipo: Seccion, transaccionId: string) => Promise<void>;
  editarTransaccion: (quincenaId: string, tipo: Seccion, transaccionId: string, datos: DatosTransaccion) => Promise<void>;
  editarQuincena: (id: string, nombre: string, tasaCambio: number) => Promise<void>;
  setTasaCambioPorDefecto: (tasa: number) => void;
}

export const useStore = create<AppStore>()((set, get) => ({
  quincenas: [],
  quincenaActualId: null,
  tasaCambioPorDefecto: 540,
  user: null,
  loading: true,

  setUser: (user) => set({ user, loading: false }),

  syncFromSupabase: async () => {
    const user = get().user;
    if (!user) return;

    set({ loading: true });

    const { data: quincenasRows, error: qErr } = await supabase
      .from('quincenas')
      .select('id, nombre, tasa_cambio, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (qErr) {
      set({ loading: false });
      return;
    }

    const quincenasMap = new Map<string, Quincena>();
    const quincenas: Quincena[] = [];

    for (const row of quincenasRows ?? []) {
      const q = buildQuincena(row);
      quincenasMap.set(q.id, q);
      quincenas.push(q);
    }

    if (quincenas.length > 0) {
      const ids = quincenas.map((q) => q.id);
      const { data: transaccionesRows } = await supabase
        .from('transacciones')
        .select('id, quincena_id, tipo, descripcion, monto, moneda, fecha')
        .in('quincena_id', ids)
        .eq('user_id', user.id);

      for (const row of transaccionesRows ?? []) {
        const q = quincenasMap.get(row.quincena_id);
        if (q) {
          addTransaccionRows(q, [row]);
        }
      }
    }

    set({ quincenas, loading: false });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, quincenas: [], quincenaActualId: null, loading: false });
  },

  crearQuincena: async (nombre, tasaCambio) => {
    const user = get().user;
    if (!user) throw new Error('No authenticated');

    const id = uuidv4();
    const createdAt = new Date().toISOString();

    const { error } = await supabase.from('quincenas').insert({
      id,
      user_id: user.id,
      nombre,
      tasa_cambio: tasaCambio,
      created_at: createdAt,
    });

    if (error) throw error;

    const nuevaQuincena: Quincena = { id, nombre, tasaCambio, createdAt, ingresos: [], gastos: [], ahorro: [] };
    set((state) => ({
      quincenas: [nuevaQuincena, ...state.quincenas],
      quincenaActualId: id,
    }));

    return id;
  },

  eliminarQuincena: async (id) => {
    const { error } = await supabase.from('quincenas').delete().eq('id', id);
    if (error) throw error;

    set((state) => ({
      quincenas: state.quincenas.filter((q) => q.id !== id),
      quincenaActualId: state.quincenaActualId === id ? null : state.quincenaActualId,
    }));
  },

  seleccionarQuincena: (id) => set({ quincenaActualId: id }),

  agregarTransaccion: async (quincenaId: string, tipo: Seccion, descripcion: string, monto: number, moneda: Moneda) => {
    const user = get().user;
    if (!user) throw new Error('No authenticated');

    const id = uuidv4();
    const fecha = new Date().toISOString();

    const { error } = await supabase.from('transacciones').insert({
      id,
      quincena_id: quincenaId,
      user_id: user.id,
      tipo: TIPO_MAP[tipo],
      descripcion,
      monto,
      moneda,
      fecha,
    });

    if (error) throw error;

    const transaccion: Transaccion = { id, descripcion, monto, moneda, fecha };
    set((state) => ({
      quincenas: state.quincenas.map((q) =>
        q.id === quincenaId ? { ...q, [tipo]: [...q[tipo], transaccion] } : q
      ),
    }));
  },

  agregarIngreso: (quincenaId, descripcion, monto, moneda) =>
    get().agregarTransaccion(quincenaId, 'ingresos', descripcion, monto, moneda),

  agregarGasto: (quincenaId, descripcion, monto, moneda) =>
    get().agregarTransaccion(quincenaId, 'gastos', descripcion, monto, moneda),

  agregarAhorro: (quincenaId, descripcion, monto, moneda) =>
    get().agregarTransaccion(quincenaId, 'ahorro', descripcion, monto, moneda),

  eliminarTransaccion: async (quincenaId, tipo, transaccionId) => {
    const { error } = await supabase.from('transacciones').delete().eq('id', transaccionId);
    if (error) throw error;

    set((state) => ({
      quincenas: state.quincenas.map((q) =>
        q.id === quincenaId
          ? { ...q, [tipo]: q[tipo].filter((t) => t.id !== transaccionId) }
          : q
      ),
    }));
  },

  editarTransaccion: async (quincenaId, tipo, transaccionId, datos) => {
    const { error } = await supabase
      .from('transacciones')
      .update({ descripcion: datos.descripcion, monto: datos.monto, moneda: datos.moneda })
      .eq('id', transaccionId);
    if (error) throw error;

    set((state) => ({
      quincenas: state.quincenas.map((q) =>
        q.id === quincenaId
          ? {
              ...q,
              [tipo]: q[tipo].map((t) =>
                t.id === transaccionId ? { ...t, ...datos } : t
              ),
            }
          : q
      ),
    }));
  },

  editarQuincena: async (id, nombre, tasaCambio) => {
    const { error } = await supabase
      .from('quincenas')
      .update({ nombre, tasa_cambio: tasaCambio })
      .eq('id', id);
    if (error) throw error;

    set((state) => ({
      quincenas: state.quincenas.map((q) =>
        q.id === id ? { ...q, nombre, tasaCambio } : q
      ),
    }));
  },

  setTasaCambioPorDefecto: (tasa) => set({ tasaCambioPorDefecto: tasa }),
}));
