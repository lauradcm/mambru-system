# Fase 2 · Catálogo e inventario

**Objetivo:** materiales, productos con receta, movimientos de inventario inmutables, stock disponible y alertas de stock mínimo.

**Depende de:** fase 1. **Casos de uso:** CUS-09 a CUS-13. **RNF:** 07, 09, 14.
**Reglas:** BR-009, BR-010, BR-011, BR-012, BR-013.
**Fuera:** compras y producción (las entradas por compra y consumo llegan en las fases 3 y 4).

## Archivos
`supabase/migrations/0003_inventario.sql`, `backend/app/features/inventario/`, `frontend/src/features/inventario/`.

## Tareas
- [ ] **2.1 Migración (2 h).** `materiales`, `productos`, `recetas`, `movimientos_inventario`, `alertas`, vista `v_stock_productos`, RLS y privilegios por columna (BR-013). Datos de ejemplo en `seed.sql`: 8 materiales y 5 productos con receta.
- [ ] **2.2 Service de inventario (2–3 h).** `features/inventario/service.py` con funciones públicas para otras features: `entrada(...)`, `salida(...)`, `ajuste(...)`, `reservar(...)`, `liberar(...)`. Cada una hace `UPDATE … RETURNING` atómico (salida y reserva con condición `>=`), inserta el movimiento con `stock_resultante` y, si un material queda bajo el mínimo, crea la alerta (BR-012). Lanza `StockInsuficiente` si no se puede.
- [ ] **2.3 Endpoint de movimientos (1 h).** `POST /inventario/movimientos` para entradas, salidas y ajustes manuales (motivo obligatorio en ajustes).
- [ ] **2.4 Services y hooks del frontend (2 h).** `inventario.service.ts`: CRUD de materiales y productos (Supabase), recetas, lectura de `v_stock_productos`, movimientos y alertas; registrar movimiento (API). Hooks con TanStack Query e invalidación.
- [ ] **2.5 Pantalla de inventario (2–3 h).** Pestañas "Materiales" y "Productos terminados"; tabla con barra de nivel (verde, amarilla, roja según el mínimo); en productos, columnas "Reservado" y "Disponible"; modal "Registrar movimiento".
- [ ] **2.6 Detalle de producto y receta (2 h).** Ficha con precio y stock, editor de receta (agregar, editar, quitar materiales), interruptor "Producto impreso", línea de tiempo de movimientos.
- [ ] **2.7 Historial de movimientos (1–2 h).** Filtros por material o producto y rango de fechas (CUS-13).
- [ ] **2.8 Alertas en la cabecera (1 h).** La campana muestra las alertas no leídas y permite marcarlas como leídas.

## Criterios de aceptación
1. Una salida mayor al stock responde 409 `STOCK_INSUFICIENTE` y no cambia nada.
2. Dos salidas simultáneas por el último stock: solo una se aplica y el stock final es 0 (RNF-07).
3. Desde el navegador no se puede escribir `stock_actual` (verificado con una llamada directa a Supabase con el token del Administrador).
4. No existe forma de editar o borrar un movimiento; un ajuste sin motivo se rechaza.
5. Bajar un material de su mínimo crea una alerta visible en la campana.

## Tests mínimos
Backend: entrada, salida, salida insuficiente, ajuste sin motivo, concurrencia de dos salidas (`asyncio.gather`), alerta de mínimo, reserva y liberación. Frontend: barra de nivel según stock y mínimo.
