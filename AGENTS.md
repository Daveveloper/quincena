# Quincena App — Guía para Agentes IA

## Descripción General

Gestor de gastos por quincena, bimonetario (USD/CRC). SPA hecha en React con autenticación y persistencia en **Supabase** (Postgres + Auth). Es multiusuario: cada fila se aísla por `user_id` mediante RLS.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | React 19 |
| Build | Vite 8 + TypeScript 6 (strict) |
| Estilos | Tailwind CSS 4 (CSS-first, sin tailwind.config.js) |
| Estado | Zustand 5 (sin persist; se sincroniza desde Supabase) |
| Backend | Supabase (`@supabase/supabase-js` v2): Auth + Postgres |
| Iconos | lucide-react |
| IDs | uuid v13 |
| Linter | ESLint 9 (flat config) + typescript-eslint |
| Testing | No existe |
| Routing | Manual con useState (sin react-router) |
| Package manager | npm |

## Variables de Entorno

Definidas en `.env` (gitignoreado). Se leen en `src/lib/supabase.ts` con `import.meta.env`:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Estructura del Proyecto

```
src/
├── App.tsx                    # Root — sesión auth, vista actual, modales (quincena/config), Toast
├── main.tsx                   # Entry point
├── index.css                  # @import "tailwindcss" + @theme tokens
├── components/
│   ├── AuthScreen.tsx         # Login / registro con Supabase Auth
│   ├── Sidebar.tsx            # Navegación lateral, logout, exportar CSV
│   ├── PanelPrincipal.tsx     # Dashboard / listado de quincenas
│   ├── DetalleQuincena.tsx    # Detalle de una quincena
│   ├── QuincenaForm.tsx       # Formulario crear quincena
│   ├── TransaccionForm.tsx    # Formulario agregar transacción
│   ├── FloatingActions.tsx    # Acciones flotantes
│   └── ui/                    # Primitivas reutilizables
│       ├── Button.tsx         # forwardRef + interface Props
│       ├── Input.tsx          # forwardRef + interface Props
│       ├── Select.tsx         # forwardRef + interface Props
│       ├── Card.tsx           # forwardRef + interface Props
│       ├── Modal.tsx          # Portal + overlay
│       ├── Toast.tsx          # Render de notificaciones
│       └── index.ts           # Barrel exports (Button, Input, Select, Card, Modal)
├── hooks/
│   ├── useResumenQuincena.ts  # Memoiza calcularResumenQuincena()
│   └── useAhorroAcumulado.ts  # Memoiza obtenerAhorroAcumulado()
├── lib/
│   └── supabase.ts            # Cliente Supabase (createClient)
├── store/
│   ├── useStore.ts            # Store principal (cuenta, quincenas, transacciones)
│   └── toastStore.ts          # Store de toasts (auto-dismiss 3s)
├── types/
│   └── index.ts               # Todos los tipos del dominio
└── utils/
    ├── calculos.ts            # calcularResumenQuincena(), obtenerAhorroAcumulado()
    ├── export.ts              # exportarACSV()
    └── formatters.ts          # formatoMoneda(), formatearFecha()

supabase/
└── migrations/
    └── 001_initial.sql        # Esquema: quincenas, transacciones, índices, RLS
```

## Convenciones de Código

### Nombrado
- **Componentes**: `PascalCase.tsx` — exportación nombrada
- **UI primitives**: `forwardRef` + `interface Props` + `displayName`
- **Utilidades**: `camelCase.ts`
- **Tipos**: centralizados en `types/index.ts`
- **Store**: `useStore.ts` / `toastStore.ts` (convención de Zustand)

### TypeScript
- `verbatimModuleSyntax` activado → **siempre usar `import type`** para importaciones solo de tipos
- `erasableSyntaxOnly` activado → no usar enums, namespaces, ni decoradores
- Tipos del dominio en `types/index.ts`:

```typescript
type Moneda = 'USD' | 'CRC';

interface Transaccion {
  id: string;
  descripcion: string;
  monto: number;
  moneda: Moneda;
  fecha: string;
}

interface Quincena {
  id: string;
  nombre: string;
  tasaCambio: number;
  ingresos: Transaccion[];
  gastos: Transaccion[];
  ahorro: Transaccion[];
  createdAt: string;
}

interface DatosTransaccion {
  descripcion: string;
  monto: number;
  moneda: Moneda;
}

interface ResumenQuincena {
  totalIngresosUSD: number;
  totalIngresosCRC: number;
  totalGastosUSD: number;
  totalGastosCRC: number;
  totalAhorroUSD: number;
  totalAhorroCRC: number;
  saldoUSD: number;
  saldoCRC: number;
}
```

### Estado Global (Zustand)

`useStore` (principal). Los métodos de escritura son **async** y persisten en Supabase; la UI se actualiza optimistamente tras la respuesta.

```typescript
interface AppStore {
  quincenas: Quincena[];
  quincenaActualId: string | null;
  tasaCambioPorDefecto: number;   // default 540
  user: User | null;
  loading: boolean;               // true al iniciar

  setUser(user | null): void;
  syncFromSupabase(): Promise<void>;   // carga quincenas + transacciones del user
  signOut(): Promise<void>;

  crearQuincena(nombre, tasaCambio): Promise<string>;
  eliminarQuincena(id): Promise<void>;
  seleccionarQuincena(id | null): void;

  agregarTransaccion(quincenaId, tipo, descripcion, monto, moneda): Promise<void>;
  agregarIngreso(quincenaId, descripcion, monto, moneda): Promise<void>;
  agregarGasto(quincenaId, descripcion, monto, moneda): Promise<void>;
  agregarAhorro(quincenaId, descripcion, monto, moneda): Promise<void>;

  eliminarTransaccion(quincenaId, tipo, transaccionId): Promise<void>;
  editarTransaccion(quincenaId, tipo, transaccionId, datos): Promise<void>;
  editarQuincena(id, nombre, tasaCambio): Promise<void>;
  setTasaCambioPorDefecto(tasa): void;
}

type Seccion = 'ingresos' | 'gastos' | 'ahorro';
// Mapea a tipo en DB: 'ingreso' | 'gasto' | 'ahorro' (TIPO_MAP en useStore.ts)
```

Acceso desde componentes con selectores: `const quincenas = useStore((s) => s.quincenas);`

Estado computado en hooks memoizados:
- `useResumenQuincena(id)` → `calcularResumenQuincena()` (`src/utils/calculos.ts`)
- `useAhorroAcumulado()` → `obtenerAhorroAcumulado()` (`src/utils/calculos.ts`)

### Datos / Supabase

Esquema en `supabase/migrations/001_initial.sql`. Tablas (columnas relevantes):

- `quincenas`: `id` (uuid), `user_id` (FK auth.users), `nombre`, `tasa_cambio` (numeric, default 540), `created_at`
- `transacciones`: `id` (uuid), `quincena_id` (FK quincenas, cascade), `user_id` (FK auth.users), `tipo` (`ingreso|gasto|ahorro`), `descripcion`, `monto` (numeric), `moneda` (`USD|CRC`), `fecha`

- RLS habilitado en ambas tablas; políticas `auth.uid() = user_id` para todas las operaciones.
- Los IDs se generan en el cliente con `uuidv4()`.
- Los nombres en DB son `snake_case`; se mapean a `camelCase` en el dominio (`tasa_cambio` → `tasaCambio`, etc.).

### Autenticación

Flujo en `App.tsx`:
1. `supabase.auth.getSession()` + suscripción a `onAuthStateChange`.
2. Con sesión → `setUser()` + `syncFromSupabase()`.
3. Sin usuario → renderiza `<AuthScreen />` (login/registro con `signInWithPassword` / `signUp`).
4. `loading` inicial → spinner; `signOut()` limpia usuario y quincenas.

### Estilos
- Tailwind utility classes 100%, sin CSS modules ni CSS-in-JS
- Tema definido en `src/index.css` con `@theme`:
  - `surface` (#CCDAD1), `surface-hover`
  - `sidebar` (#38302E), `sidebar-hover`, `sidebar-active`
  - `accent` (#9CAEA9), `accent-hover`
  - `muted`, `muted-light`, `border`
  - `text`, `text-muted`
  - `danger`, `warning`, `savings`
- Transiciones: `transition-all duration-200`
- Focus: `focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent`
- Animaciones utilitarias: `.animate-slide-up`, `.animate-scale-in`

### Routing
No hay router. Se usa `useState<Vista>` en `App.tsx`:
```typescript
type Vista = 'panel' | 'quincena';
```
La navegación se hace vía `Sidebar` y callbacks pasados como props a los hijos.

## Skills

### react-expert

Cargar en contexto siempre que se necesite trabajar con componentes React, estado (Zustand), estilos (Tailwind CSS 4), routing, TypeScript, performance, accesibilidad o testing. Ver `skills/react-expert/SKILL.md` para detalles completos.

## Comandos

```bash
npm run dev      # Iniciar dev server
npm run build    # Type check (tsc -b) + build
npm run lint     # ESLint
npm run preview  # Preview build
```

## Notas para Agentes

- Toda operación de datos pasa por Supabase; no reintroducir `localStorage`/persist sin pedido explícito.
- Las escrituras deben ir acompañadas de actualización optimista del estado, como en `useStore.ts`.
- Respetar los tipos de `types/index.ts`; no duplicar interfaces.
- No hay tests ni framework de testing configurado.
