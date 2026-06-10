# Quincena App — Guía para Agentes IA

## Descripción General

Gestor de gastos por quincena, bimonetario (USD/CRC), 100% cliente. No tiene backend.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | React 19 |
| Build | Vite 8 + TypeScript 6 (strict) |
| Estilos | Tailwind CSS 4 (CSS-first, sin tailwind.config.js) |
| Estado | Zustand 5 + persist middleware → localStorage |
| Iconos | lucide-react |
| IDs | uuid v13 |
| Linter | ESLint 9 (flat config) + typescript-eslint |
| Testing | No existe |
| Routing | Manual con useState (sin react-router) |
| Package manager | npm |

## Estructura del Proyecto

```
src/
├── App.tsx                    # Root — maneja vista actual con useState
├── main.tsx                   # Entry point
├── index.css                  # @import "tailwindcss" + @theme tokens
├── components/
│   ├── PanelPrincipal.tsx     # Dashboard / listado de quincenas
│   ├── DetalleQuincena.tsx    # Detalle de una quincena
│   ├── QuincenaForm.tsx       # Formulario crear quincena
│   ├── TransaccionForm.tsx    # Formulario agregar transacción
│   └── ui/                    # Primitivas reutilizables
│       ├── Button.tsx         # forwardRef + interface Props
│       ├── Input.tsx          # forwardRef + interface Props
│       ├── Select.tsx         # forwardRef + interface Props
│       ├── Card.tsx           # forwardRef + interface Props
│       ├── Modal.tsx          # Portal + overlay
│       └── index.ts           # Barrel exports
├── store/
│   └── useStore.ts            # Zustand store con persist
├── types/
│   └── index.ts               # Todos los tipos del dominio
└── utils/
    └── formatters.ts          # formatoMoneda(), formatoFecha()
```

## Convenciones de Código

### Nombrado
- **Componentes**: `PascalCase.tsx` — exportación nombrada
- **UI primitives**: `forwardRef` + `interface Props` + `displayName`
- **Utilidades**: `camelCase.ts`
- **Tipos**: centralizados en `types/index.ts`
- **Store**: `useStore.ts` (convention de Zustand)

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

interface ResumenQuincena {
  totalIngresosUSD: number;
  totalGastosUSD: number;
  totalAhorroUSD: number;
  balanceUSD: number;
}
```

### Estado Global (Zustand)

```typescript
interface AppStore {
  quincenas: Quincena[];
  quincenaActualId: string | null;

  crearQuincena(id, nombre, tasaCambio): void;
  eliminarQuincena(id): void;
  seleccionarQuincena(id | null): void;
  agregarIngreso(quincenaId, descripcion, monto, moneda): void;
  agregarGasto(quincenaId, descripcion, monto, moneda): void;
  agregarAhorro(quincenaId, descripcion, monto, moneda): void;
  eliminarTransaccion(quincenaId, tipo, transaccionId): void;
}

// Funciones computadas extraídas a hooks memoizados:
// useResumenQuincena(id) → usa calcularResumenQuincena() desde src/utils/calculos.ts
// useAhorroAcumulado()  → usa obtenerAhorroAcumulado() desde src/utils/calculos.ts
```

Acceso desde componentes: `const { quincenas, crearQuincena } = useStore();`
Para funciones computadas: `useStore.getState().calcularResumenQuincena(id)`

### Estilos
- Tailwind utility classes 100%, sin CSS modules ni CSS-in-JS
- Tema definido en `src/index.css` con `@theme`:
  - `primary`, `primary-dark` → azul (#2563eb, #1d4ed8)
  - `success` → verde (#10b981) usado para USD
  - `warning` → amarillo (#f59e0b)
  - `danger` → rojo (#ef4444)
  - `usd` → verde, `crc` → azul
- Transiciones: `transition-all duration-200`
- Focus: `focus:outline-none focus:ring-2 focus:ring-blue-500`

### Routing
No hay router. Se usa `useState<Vista>` en `App.tsx`:
```typescript
type Vista = 'panel' | 'quincena';
```
La navegación se hace pasando setter como prop a los hijos.

## Skills

### react-expert

Cargar en contexto siempre que se necesite trabajar con componentes React, estado (Zustand), estilos (Tailwind CSS 4), routing, TypeScript, performance, accesibilidad o testing. Ver `skills/react-expert/SKILL.md` para detalles completos.

## Datos

Toda la app es offline-first. Los datos persisten en `localStorage` bajo la clave `quincena-storage` (Zustand persist). No hay API, fetch, ni base de datos.

## Comandos

```bash
npm run dev      # Iniciar dev server
npm run build    # Type check + build
npm run lint     # ESLint
npm run preview  # Preview build
```
