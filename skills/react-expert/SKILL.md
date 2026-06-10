---
name: react-expert
description: >-
  Guía para desarrollo React con TypeScript strict, Zustand, Tailwind CSS 4 y
  routing manual. Cubre arquitectura de componentes, estado global, performance,
  accesibilidad y testing. Aplica siempre que se trabaje en componentes React,
  stores, estilos, o se discutan patrones de diseño en el frontend. Úsalo también
  cuando el proyecto tenga convenciones específicas como `verbatimModuleSyntax`,
  `erasableSyntaxOnly`, o CSS-first Tailwind sin tailwind.config.js.
---

# React Expert Skill

Esta skill describe las convenciones y buenas prácticas para el desarrollo React
en este proyecto. Sigue estas guías para mantener consistencia, performance y
mantenibilidad.

---

## 1. Arquitectura de Componentes

### Jerarquía

```
pages/          → Composición de features, manejo de vistas (ej. App.tsx)
features/       → Lógica de negocio, layouts (PanelPrincipal, DetalleQuincena)
ui/             → Primitivas reutilizables sin lógica de dominio (Button, Input, Card)
```

Actualmente pages y features conviven en `components/`. Si el proyecto crece,
sepáralos.

### Reglas

- **Exportación nombrada** siempre. `export const Componente = ...`
- **Archivos**: `PascalCase.tsx` para componentes, `camelCase.ts` para utilidades/hooks.
- **forwardRef + displayName** en toda UI primitive que pueda recibir una ref.
- **Props tipadas** con `interface Props` co-localizada justo encima del componente.
- Un componente por archivo. Si hay un subcomponente privado (solo usado ahí),
  puede ir en el mismo archivo pero al final.

```typescript
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', ...props }, ref) => {
    // ...
  }
);
Button.displayName = 'Button';
```

### Composición

Prefiere composición sobre configuración. Si un componente tiene más de 3
variantes o props booleanas que se excluyen mutuamente, es señal de que
deberían ser componentes separados.

---

## 2. TypeScript en React

### verbatimModuleSyntax

`import type` es obligatorio para importaciones solo de tipos. Esto evita que
el bundler cargue código muerto.

```typescript
// ✅ Correcto
import type { Moneda } from '../types';
import { useState } from 'react';

// ❌ Incorrecto
import { Moneda } from '../types';
```

### erasableSyntaxOnly

No uses enums, namespaces ni decorators. Son features de TypeScript que generan
código en runtime y no son compatibles con esta configuración.

```typescript
// ✅ Correcto
type Moneda = 'USD' | 'CRC';

// ❌ Incorrecto
enum Moneda { USD, CRC }
```

### Tipado de eventos

```typescript
import type { FormEvent, ChangeEvent } from 'react';

const handleSubmit = (e: FormEvent) => { ... };
const handleChange = (e: ChangeEvent<HTMLInputElement>) => { ... };
```

### Children

```typescript
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
```

---

## 3. Estado con Zustand

### Estructura del Store

Un store único por dominio. El estado es plano (sin anidamiento profundo).
Las acciones modifican el estado con `set()`.

```typescript
interface AppStore {
  items: Item[];
  selectedId: string | null;

  addItem: (data: ItemData) => void;
  removeItem: (id: string) => void;
}
```

### Persist

Usa `persist` middleware con una clave única en localStorage. El store se
hidrata asincrónicamente al cargar la app — usa `onRehydrate` si necesitas
mostrar un loader.

```typescript
export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({ ... }),
    { name: 'app-storage' }
  )
);
```

### Selectores

**Nunca** desestructures todo el store en un componente si solo necesitas una
parte. Cada propiedad desestructrada crea una suscripción.

```typescript
// ✅ Correcto — solo escucha cambios en `items`
const items = useStore((s) => s.items);

// ✅ Correcto — múltiples selectores angostos
const items = useStore((s) => s.items);
const addItem = useStore((s) => s.addItem);

// ❌ Incorrecto — suscripción a todo el store
const { items, addItem } = useStore();
```

Para objetos derivados, usa `useShallow` para comparación superficial:

```typescript
import { useShallow } from 'zustand/react/shallow';

const { items, selectedId } = useStore(
  useShallow((s) => ({ items: s.items, selectedId: s.selectedId }))
);
```

### Funciones Computadas

No pongas lógica pesada dentro del store. Las funciones como
`calcularResumenQuincena` son más mantenibles como funciones puras fuera del
store, envueltas en hooks con `useMemo`.

```typescript
// store/functions.ts — fuera del store
export function calcularResumen(data: InputData): Resumen { ... }

// hooks/useResumen.ts
export function useResumen(id: string) {
  const quincena = useStore((s) => s.quincenas.find((q) => q.id === id));
  return useMemo(() => calcularResumen(quincena), [quincena]);
}
```

### Acceso fuera de React

Usa `useStore.getState()` para acceder al estado desde fuera de un componente
(event handlers, callbacks, timers).

---

## 4. Routing

### Patrón Actual

`useState<Vista>` en App.tsx con setters pasados como props. Funciona bien
para apps con 2-3 vistas.

```typescript
type Vista = 'panel' | 'quincena';
const [vista, setVista] = useState<Vista>('panel');
```

### Cuándo migrar a react-router

- Necesitas deep linking (URLs compartibles)
- Más de 5 vistas
- Navegación con historial (forward/back)
- Rutas anidadas o parámetros en URL

Si migras, mantenlo simple: react-router-dom v7+, layouts por ruta, sin
data loaders (no hay backend).

### Navegación

Pasa `onNavigate` como prop a los hijos. No importes el setter directamente
desde el componente hijo — mantenlos desacoplados.

---

## 5. Tailwind CSS 4

### CSS-first — Sin tailwind.config.js

Tailwind CSS 4 adopta el paradigma **CSS-first**. Toda la configuración del
theme se declara en `@theme` dentro de `index.css`. **No uses
`tailwind.config.js`** — en v4 es un plugin de compatibilidad obsoleto, no el
mecanismo principal. Si necesitas personalizar colores, spacing, breakpoints,
o cualquier token, se hace exclusivamente en CSS con `@theme`.

```css
@import "tailwindcss";

@theme {
  --color-primary: #2563eb;
  --color-success: #10b981;
}
```

Todas las variables generadas son accesibles como `var(--color-primary)` en
runtime, y como `bg-primary`, `text-primary`, etc. en clases de Tailwind.
No necesitas `tailwind.config.js` ni `postcss.config.js` — Vite + el plugin
`@tailwindcss/vite` lo maneja.

### ⚠️ Clases Dinámicas

**Nunca** uses template strings para construir clases Tailwind. El escáner
estático de Tailwind no reconoce cadenas interpoladas y no generará esas
clases en producción.

```typescript
// ❌ Incorrecto — no funciona en prod
className={`text-${color}-600`}

// ✅ Correcto — string completo
const colorMap = { emerald: 'text-emerald-600', red: 'text-red-600' };
className={colorMap[variant]}
```

### Utility-First

No extraigas clases a menos que un grupo de 3+ elementos se repita en 3+
lugares. Si lo haces, usa `@apply` en `index.css` solo como último recurso
— es más mantenible tener las utilidades visibles en el JSX.

### Transiciones y Focus

```typescript
className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
```

---

## 6. Performance

### React.memo

Úsalo solo en componentes que:
- Renderizan listas largas (10+ items)
- Son children de un contenedor que se rerenderiza frecuentemente
- Tienen props complejas que cambian con poca frecuencia

No envuelvas todo componente en `memo` por defecto — la comparación de props
tiene costo.

### useMemo / useCallback

- `useMemo`: para valores derivados costosos (arrays/objetos que cambian forma)
- `useCallback`: para pasar referencias estables a hijos memoizados

No los uses profilácticamente. Mide primero si hay rerenders innecesarios.

### Clave: selectores angostos en Zustand

El mayor riesgo de performance en esta app viene de stores grandes con
suscripciones anchas. Un componente que hace `useStore()` sin selector se
rerenderiza en **cada** cambio del store. Usa selectores específicos.

---

## 7. Formularios y Validación

### Patrón

```typescript
const [values, setValues] = useState({ campo: '' });
const [errors, setErrors] = useState<Record<string, string>>({});

const handleSubmit = (e: FormEvent) => {
  e.preventDefault();
  const newErrors: Record<string, string> = {};
  if (!values.campo.trim()) newErrors.campo = 'Campo requerido';
  if (Object.keys(newErrors).length) { setErrors(newErrors); return; }
  onSubmit(values);
};
```

- Estado local en el formulario, no en el store
- Limpia errores por campo al escribir (`onChange`)
- Muestra errores inline debajo del input correspondiente
- No uses librerías de formularios a menos que tengas 10+ campos con validación compleja

---

## 8. Accesibilidad

### Modal

Todo modal debe:
- Cerrar con tecla Escape
- Atrapar el foco (focus trap)
- Enfocar el primer elemento interactivo al abrir
- Restaurar el foco al cerrar
- Tener `role="dialog"` y `aria-modal="true"`

### Navegación por teclado

Todos los elementos interactivos deben ser accesibles por teclado. Los botones
sin texto deben tener `aria-label`.

### Contraste

Usa los colores del theme. Mantén ratio de contraste ≥ 4.5:1 para texto normal.
No uses solo color para transmitir información (ej. estado: icono + texto + color).

---

## 9. Testing (filosofía)

Esta app no tiene tests aún. Cuando se agreguen:

- **Store tests primero**: las funciones computadas como `calcularResumen` son
  lógica pura, fáciles de testear y de alto valor (manejan dinero).
- **Component tests después**: los componentes con estado local (formularios)
  y los críticos (modal, resumen de quincena).
- **Sin tests de snapshot** — son frágiles y dan falsa confianza.
- Herramienta sugerida: Vitest + @testing-library/react.

---

## 10. Checklist para Revisión de Código

Antes de dar por terminado un cambio, verifica:

- [ ] `import type` usado para importaciones solo de tipos
- [ ] Sin clases Tailwind dinámicas (string interpolation)
- [ ] Selectores de Zustand angostos (no desestructurar todo el store)
- [ ] `displayName` en componentes con `forwardRef`
- [ ] Modal cierra con Escape
- [ ] Formularios limpian errores al escribir
- [ ] Sin objetos/arrays nuevos inline en props de hijos memoizados
- [ ] Sin `tailwind.config.js` — toda la configuración via `@theme` en CSS
- [ ] Props tipadas con `interface` co-localizada
