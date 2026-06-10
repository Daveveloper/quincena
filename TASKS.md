# Tasks — Quincena App

## 🔴 Bug

### TASK-01: Clases Tailwind dinámicas no funcionan en producción ✅

**Archivo:** `src/components/TransaccionForm.tsx:62`

```tsx
<h3 className={`text-lg font-semibold text-${config.color}-600`}>
```

Tailwind 4 usa escaneo estático. `text-${config.color}-600` no se incluirá en el CSS de producción.

**Solución:** Usar un objeto con clases fijas:

```tsx
const colorMap = { emerald: 'text-emerald-600', red: 'text-red-600', purple: 'text-purple-600' };
<h3 className={`text-lg font-semibold ${colorMap[config.color]}`}>
```

---

## 🟡 Arquitectura

### TASK-02: Eliminar estado duplicado de quincena seleccionada ✅

**Archivos:** `src/App.tsx`, `src/store/useStore.ts`

`App.tsx` mantiene `quincenaSeleccionada` como estado local, pero el store ya tiene `quincenaActualId`. El localState y el store pueden desincronizarse.

**Solución:** Usar el store como única fuente de verdad. Leer `quincenaActualId` del store.

---

### TASK-03: `crearQuincena` debe retornar el nuevo ID ✅

**Archivos:** `src/store/useStore.ts:30-44`, `src/App.tsx:21-26`

`App.tsx` hace `useStore.getState().quincenas[0]?.id` para obtener el ID de la quincena creada. Es frágil.

**Solución:** Eliminado — `crearQuincena` ya setea `quincenaActualId` internamente, ya no se necesita leer el ID desde afuera.

---

### TASK-04: Memoizar funciones computadas del store ✅

**Archivo:** `src/store/useStore.ts`

`calcularResumenQuincena` y `obtenerAhorroAcumulado` se recalculan en cada `set` del store aunque los datos no cambien.

**Solución:** Extraer a funciones puras fuera del store y usar hooks con `useMemo`/`useShallow` en los componentes. O usar selectores derivados con Zustand.

---

### TASK-05: Agregar tests unitarios

**Archivo nuevo:** `src/store/__tests__/useStore.test.ts`

La app no tiene tests. Al ser financiera, los cálculos de conversión de moneda y resúmenes deben tener cobertura.

**Solución:** Agregar Vitest + testing-library/react, testear `calcularResumenQuincena`, `obtenerAhorroAcumulado`, y las acciones del store.

---

## 🟠 UX / Accesibilidad

### TASK-06: Cerrar modal con tecla Escape y atrapar foco ✅

**Archivo:** `src/components/ui/Modal.tsx`

El modal no responde a Escape ni atrapa el foco (no se puede tabear dentro del modal sin salir).

**Solución:** Agregar `onKeyDown` para Escape, usar `useEffect` para enfocar el primer elemento interactivo al abrir, y un focus trap básico.

---

### TASK-07: Reemplazar `confirm()` nativo por Modal de confirmación ✅

**Archivo:** `src/components/DetalleQuincena.tsx:79-84`

Usar `confirm()` rompe la identidad visual de la app.

**Solución:** Agregar un estado `confirmDelete` y mostrar un `Modal` con el mensaje y dos botones (Cancelar / Eliminar).

---

### TASK-08: Agregar sistema de notificaciones (toast) ✅

**Archivo nuevo:** `src/components/ui/Toast.tsx`

No hay feedback visual después de crear/eliminar transacciones o quincenas.

**Solución:** Crear un componente Toast simple y un store pequeño para la cola de notificaciones. Mostrar toasts en `App.tsx`.

---

### TASK-09: Agregar estado de carga para lectura inicial de localStorage ✅

**Archivo:** `src/App.tsx`

No hay distinción entre "sin datos" y "cargando". Aunque es local, la lectura inicial de localStorage con Zustand persist tiene un micro-estado de carga.

**Solución:** Usar el `onRehydrate` de Zustand persist para mostrar un spinner mientras se hidrata el store.

---

## 🔵 Funcionalidad

### TASK-10: Editar transacciones ✅

**Archivos:** `src/components/TransaccionForm.tsx`, `src/components/DetalleQuincena.tsx`, `src/store/useStore.ts`

No se puede modificar una transacción existente. Solo eliminar y volver a crear.

**Solución:** Agregar `editarTransaccion(quincenaId, tipo, transaccionId, data)` al store. Modificar `TransaccionForm` para aceptar valores iniciales. Agregar botón de editar en cada fila de transacción.

---

### TASK-11: Editar quincena (nombre y tasa de cambio) ✅

**Archivos:** `src/components/QuincenaForm.tsx`, `src/components/DetalleQuincena.tsx`, `src/store/useStore.ts`

No se puede modificar el nombre ni la tasa de cambio después de crear la quincena.

**Solución:** Agregar `editarQuincena(id, nombre, tasaCambio)` al store. Reutilizar `QuincenaForm` con props opcionales de edición.

---

### TASK-12: Exportar datos a CSV ✅

**Archivo nuevo:** `src/utils/export.ts` + botón en UI

No hay forma de sacar los datos de la app.

**Solución:** Generar un CSV con todas las transacciones y descargarlo con `Blob` + `URL.createObjectURL`.

---

## 🟢 Mantenibilidad

### TASK-13: Crear hook `useResumenQuincena` ✅

**Archivo nuevo:** `src/hooks/useResumenQuincena.ts`

`PanelPrincipal` y `DetalleQuincena` llaman a `useStore.getState().calcularResumenQuincena()` inline, sin memoización.

**Solución:** Hook que recibe `quincenaId`, usa `useStore` con selector, memoiza el resultado. (Completado en TASK-04)

---

### TASK-14: Eliminar código muerto ✅

**Archivo:** `src/utils/formatters.ts`

`formatoNumero()` está exportada pero no se usa en ningún componente.

**Solución:** Eliminarla o usarla en los resúmenes donde corresponda.
