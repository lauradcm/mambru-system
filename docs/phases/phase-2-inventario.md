# Fase 2 · Catálogo e inventario

**Objetivo:** materiales, productos con receta, movimientos de inventario inmutables, stock disponible y alertas de stock mínimo.

**Depende de:** fase 1. **Casos de uso:** CUS-09 a CUS-13. **RNF:** 07, 09, 14.
**Reglas:** BR-009, BR-010, BR-011, BR-012, BR-013.
**Fuera:** compras y producción (las entradas por compra y consumo llegan en las fases 3 y 4).

## Archivos
`supabase/migrations/0003_inventario.sql`, `backend/app/features/inventario/`, `frontend/src/features/inventario/`.

## Tareas
- [x] **2.1 Migración (2 h).** `materiales`, `productos`, `recetas`, `movimientos_inventario`, `alertas`, vista `v_stock_productos`, RLS y privilegios por columna (BR-013). Datos de ejemplo en `seed.sql`: 8 materiales y 5 productos con receta.
- [x] **2.2 Service de inventario (2–3 h).** `features/inventario/service.py` con funciones públicas para otras features: `entrada(...)`, `salida(...)`, `ajuste(...)`, `reservar(...)`, `liberar(...)`. Cada una hace `UPDATE … RETURNING` atómico (salida y reserva con condición `>=`), inserta el movimiento con `stock_resultante` y, si un material queda bajo el mínimo, crea la alerta (BR-012). Lanza `StockInsuficiente` si no se puede.
- [x] **2.3 Endpoint de movimientos (1 h).** `POST /inventario/movimientos` para entradas, salidas y ajustes manuales (motivo obligatorio en ajustes).
- [x] **2.4 Services y hooks del frontend (2 h).** `inventario.service.ts`: CRUD de materiales y productos (Supabase), recetas, lectura de `v_stock_productos`, movimientos y alertas; registrar movimiento (API). Hooks con TanStack Query e invalidación.
- [x] **2.5 Pantalla de inventario (2–3 h).** Pestañas "Materiales" y "Productos terminados"; tabla con barra de nivel (verde, amarilla, roja según el mínimo); en productos, columnas "Reservado" y "Disponible"; modal "Registrar movimiento".
- [x] **2.6 Detalle de producto y receta (2 h).** Ficha con precio y stock, editor de receta (agregar, editar, quitar materiales), interruptor "Producto impreso", línea de tiempo de movimientos.
- [x] **2.7 Historial de movimientos (1–2 h).** Filtros por material o producto y rango de fechas (CUS-13).
- [x] **2.8 Alertas en la cabecera (1 h).** La campana muestra las alertas no leídas y permite marcarlas como leídas.

## Criterios de aceptación
1. Una salida mayor al stock responde 409 `STOCK_INSUFICIENTE` y no cambia nada.
2. Dos salidas simultáneas por el último stock: solo una se aplica y el stock final es 0 (RNF-07).
3. Desde el navegador no se puede escribir `stock_actual` (verificado con una llamada directa a Supabase con el token del Administrador).
4. No existe forma de editar o borrar un movimiento; un ajuste sin motivo se rechaza.
5. Bajar un material de su mínimo crea una alerta visible en la campana.

## Cierre (2026-11-05)
Contra el proyecto Supabase en la nube (R-04, Q-35): `npm run db:push` (sin migraciones pendientes; seed idempotente: 13 movimientos iniciales tras varias corridas) y `npm run db:types` sin diferencias. `npm run check` en verde (37 tests de frontend, 58 de backend). Navegador: Playwright + Chromium fuera del proyecto con `npm run dev`, como Administrador y como Trabajador, a 1440 y 360 px.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `test_br009_salida_sin_stock_responde_409` (API: 409 `STOCK_INSUFICIENTE`, `detalle.disponible = 3`, stock y movimientos sin cambios) y `test_br009_salida_mayor_al_stock_lanza_409_sin_cambios` (service). En el navegador, salida de 99 999 rollos de cinta → aviso "No hay stock suficiente de Cinta de embalaje 48 mm: disponible 24." | Cumplido |
| 2 | `test_rnf07_dos_salidas_simultaneas_por_el_ultimo_stock`: dos conexiones reales con `asyncio.gather` sobre 5 unidades; una aplica, la otra lanza `StockInsuficiente`, stock final 0, 1 movimiento, 1 alerta. Repetido 5 veces seguidas, siempre igual. Mismo caso para reservas. | Cumplido |
| 3 | `test_br013_rest_admin_no_puede_escribir_stock_actual`: `PATCH /rest/v1/materiales` con el token real del Administrador y la clave publicable → `42501`, stock sin cambios. También por SQL como `authenticated` (stock_actual, stock_reservado, lotes_desde_cambio_diseno, INSERT con stock). | Cumplido |
| 4 | `test_br010_rest_admin_no_puede_editar_ni_borrar_movimientos` (PATCH y DELETE por REST → `42501`) y `test_br010_admin_no_puede_escribir_movimientos` (UPDATE, DELETE, INSERT por SQL). El historial no tiene ningún botón por fila. Ajuste sin motivo: 400 en la API, CHECK en la base (`test_br010_ajuste_sin_motivo_lo_rechaza_la_base`) y "El motivo es obligatorio." en el modal (test y navegador). | Cumplido |
| 5 | En el navegador: salida de 15 rollos de cinta (24 → 9, mínimo 10). La campana pasa de 1 a 2 y muestra "Cinta de embalaje 48 mm está bajo su mínimo: quedan 9 rollo (mínimo 10)."; "Marcar como leída" la baja a 1. Sin duplicados: `test_br012_bajar_del_minimo_crea_una_sola_alerta`. La cinta se repuso con una entrada (los movimientos no se borran). | Cumplido |

Otras comprobaciones en el navegador:
- El Trabajador no ve "Nuevo material", "Editar" ni los campos de receta, y el interruptor "Producto impreso" está deshabilitado.
- En Inventario y en el modal del Trabajador todos los controles miden 48 px.
- A 360 px no hay desplazamiento horizontal en Inventario, Productos, Historial ni Detalle. Bajo 768 px las tablas pasan a tarjetas.
- No hubo errores de JavaScript.

## Tests mínimos
Backend: entrada, salida, salida insuficiente, ajuste sin motivo, concurrencia de dos salidas (`asyncio.gather`), alerta de mínimo, reserva y liberación. Frontend: barra de nivel según stock y mínimo.
