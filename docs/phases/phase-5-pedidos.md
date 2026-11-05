# Fase 5 · Pedidos, comandas y ventas

**Objetivo:** el ciclo completo del pedido manual: clientes, pedido, confirmación con reserva atómica, tablero de comandas en tiempo real, entrega con venta, pagos con comprobante interno, cancelación y devoluciones.

**Depende de:** fases 2 y 4. **Casos de uso:** CUS-20, 21, 23 a 29. **RNF:** 05, 07, 10, 11, 14.
**Reglas:** BR-016 (reserva por lote de pedido), BR-020, BR-022 a BR-028.
**Fuera:** pedidos desde WhatsApp (fase 6).

## Archivos
`supabase/migrations/0006_pedidos.sql`, `backend/app/features/pedidos/`, `frontend/src/features/pedidos/`.

## Tareas
- [x] **5.1 Migración (2 h).** `clientes` (trigger BR-020), `pedidos`, `pedido_items`, `comandas`, `comanda_historial`, `pagos`, `ventas`, `venta_items`, `devoluciones`, `devolucion_items`, FK `lotes.pedido_id`, RLS y publicación Realtime de `comandas` y `pedidos`.
- [x] **5.2 Clientes (2 h).** CRUD con Supabase, clasificación solo para Administrador, historial de compras del cliente (CUS-21).
- [x] **5.3 Crear y editar pedido en API (2 h).** `POST /pedidos` y `PUT /pedidos/{id}` (solo `BORRADOR`), precios tomados del producto, total calculado.
- [x] **5.4 Confirmar pedido (2–3 h).** `POST /pedidos/{id}/confirmar` en una transacción: reserva por ítem con `inventario.service.reservar`, crea la comanda con prioridad (BR-023) y estado según faltantes (BR-022). Validador de transiciones único en `pedidos/service.py` (BR-024).
- [x] **5.5 Comandas (2 h).** `POST /comandas/{id}/estado`, con historial. Conecta `produccion.service.registrar_produccion` para reservar lo producido y pasar la comanda a `EN_ALISTAMIENTO` cuando el lote es de origen pedido.
- [x] **5.6 Entrega, pago, cancelación, devolución (3 h).** Endpoints de `04-api-contracts.md`, cada uno en una transacción (BR-025 a BR-028). El comprobante es un PDF simple o una vista imprimible con la leyenda de RN-07.
- [x] **5.7 Lista y formulario de pedido (2–3 h).** Pestañas por estado, nuevo pedido con buscador de cliente, filas con disponibilidad en vivo ("Disponible: 120" o "Faltan 30, requiere producción"), entrega inmediata o programada.
- [x] **5.8 Tablero de comandas (2–3 h).** Kanban de 5 columnas con suscripción Realtime (las tarjetas se mueven solas), animación `layout` de Motion, acciones directas por tarjeta para el Trabajador.
- [x] **5.9 Entrega y pago (2 h).** Pantalla "Registrar entrega" con pago opcional y comprobante.

## Criterios de aceptación
1. Dos pedidos simultáneos por el último stock: solo uno lo reserva; el otro queda en `REQUIERE_PRODUCCION` (RNF-07).
2. Cancelar un pedido confirmado libera lo reservado; un pedido entregado no se puede cancelar.
3. Al confirmar un pedido en un navegador, la comanda aparece en el tablero abierto en otro navegador sin recargar.
4. Entregar descuenta stock físico y reservado, crea la venta y el saldo queda en total − pagos.
5. El Trabajador no puede cambiar la clasificación de un cliente.
6. Confirmar pedido, consultar stock y registrar entrega responden en menos de 3 s (medición manual con Postman; la de carga va en la fase 8).

## Tests mínimos
Backend: confirmación con y sin stock, concurrencia, cada transición válida e inválida, entrega total y parcial, pago y saldo, cancelación con liberación, devolución con reingreso y con merma, trigger de clasificación.

## Cierre de la parte A (2026-11-05): migración y backend
Contra el proyecto Supabase en la nube (R-04, Q-35): `npm run db:push` (aplicó `0006_pedidos.sql`; después, sin migraciones pendientes y seed idempotente, con `pedidos_seq` en 4 tras repetirlo) y `npm run db:types` sin diferencias. `npm run check` en verde (54 tests de frontend; 202 de backend, de ellos 54 de pedidos y 17 SQL). Las decisiones del PASO 1 están en Q-53 y en `01`, `03` y `04`.

Flujo real con un script httpx contra `localhost:8000` y los tokens del seed (Q-62): crear (972 ms) → confirmar (1134 ms, PENDIENTE sin faltantes) → alistar (656 ms) → lista (666 ms) → entregar (1686 ms, venta S/ 24.00) → pagar (814 ms, CMP-000009, saldo 0, con la leyenda) → consultar stock en `v_stock_productos` (378 ms). El sobre manila bajó 40 en stock físico y el reservado de otros pedidos (100) no cambió.

| Criterio | Verificación (parte A) | Estado |
| --- | --- | --- |
| 1 | `test_rnf07_dos_confirmaciones_por_el_ultimo_stock` con dos conexiones reales y `asyncio.gather`: una comanda PENDIENTE (reserva 5) y la otra REQUIERE_PRODUCCION (reserva 0); stock reservado final 5. Repetido 3 veces seguidas, siempre igual. También `test_rnf07_dos_reservas_disponibles_por_el_ultimo_stock`. | Cumplido |
| 2 | `test_br027_cancelar_confirmado_libera_la_reserva` (reservado 6 → 0, comanda CANCELADA, motivo obligatorio) y `test_br027_cancelar_entregado_responde_400` (`TRANSICION_INVALIDA`). | Cumplido |
| 3 | Realtime: `comandas` y `pedidos` están en `supabase_realtime` (`test_comandas_y_pedidos_en_realtime`). La prueba con dos navegadores va en la parte B. | Parcial (B) |
| 4 | `test_br025_entrega_total_descuenta_fisico_y_reservado_y_crea_la_venta` (20/8 → 12/0, venta 8, comanda ENTREGADA), `test_br025_entrega_parcial_y_luego_el_resto` (una sola venta) y `test_br026_pago_baja_el_saldo_y_emite_comprobante` (saldo = total − pagos; mayor al saldo → 400). | Cumplido |
| 5 | `test_br020_trabajador_no_cambia_la_clasificacion` (SQL) y `test_br020_rest_trabajador_no_cambia_la_clasificacion` (REST con el token real del Trabajador → `42501`, sin cambios). | Cumplido |
| 6 | Tiempos de arriba: confirmar 1.1 s, consultar stock 0.4 s y entregar 1.7 s, todos < 3 s (desde el Codespace hasta Supabase en us-west-2). | Cumplido |

## Cierre de la parte B (2026-11-05): frontend
`npm run check` en verde (84 tests de frontend, 202 de backend). Navegador: Playwright + Chromium fuera del proyecto con `npm run dev`. Para "dos navegadores" se usaron dos contextos aislados (equivalen a una ventana normal y una de incógnito): Administrador a 1440 px y Trabajador a 768 px (tableta).

Prueba real:
1. El Trabajador abre `/comandas`.
2. El Administrador crea PED-000288 (Panadería San José, 25 bolsas kraft, "Disponible: 343") y lo confirma.
3. En el tablero del Trabajador, la tarjeta aparece sola en Pendiente, sin recargar (verificado con una marca en `window`).
4. Con los botones de la tarjeta (48 px) pasa por "Empezar alistamiento" y "Marcar como lista" y entra a "Registrar entrega".
5. Confirma la entrega total con un pago de S/ 20 por Yape. Se abre el comprobante CMP-000020 (total S/ 30.00, saldo S/ 10.00, con la leyenda). En vista de impresión no se ven la barra lateral ni los botones.
6. El Administrador ve el pedido Entregado con saldo S/ 10.00. Bolsa kraft: stock físico 343 → 318 y reservado 25 → 0, tras cancelar PED-000286 desde la interfaz.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | Parte A: `test_rnf07_dos_confirmaciones_por_el_ultimo_stock` (una PENDIENTE y otra REQUIERE_PRODUCCION). En la interfaz, el modal de faltantes de un pedido sin stock ofrece "Crear lote" con el pedido precargado. | Cumplido |
| 2 | Parte A (tests BR-027) y navegador: el Administrador cancela PED-000286 con motivo (reservado 25 → 0, comanda CANCELADA, sin acciones después). En un pedido entregado (PED-000288) solo aparecen "Registrar pago" y "Registrar devolución", no "Cancelar". | Cumplido |
| 3 | Prueba con dos navegadores de arriba (la tarjeta llegó en el mismo render en que el Administrador vio el detalle). Además, una comanda movida desde otra sesión por la API pasó de En alistamiento a Lista en unos 2 s, sin recargar ni volver a leer el tablero. `useComandas.test` (un UPDATE actualiza la caché; un INSERT la vuelve a leer; el canal se cierra al desmontar). | Cumplido |
| 4 | Parte A (tests BR-025/026) y navegador: físico 343 → 318 y reservado de vuelta a 0, venta creada, saldo S/ 30.00 − S/ 20.00 = S/ 10.00 en el comprobante y en el detalle. | Cumplido |
| 5 | Parte A (trigger con SQL y REST del Trabajador → 42501) y navegador: en el panel del cliente, el Trabajador no ve el selector "Clasificación" y el Administrador sí (`ClienteForm.test`). | Cumplido |
| 6 | Parte A: confirmar 1.1 s, consultar stock 0.4 s y entregar 1.7 s. | Cumplido |

Otras comprobaciones:
- Pedidos, nuevo pedido, detalle, entrega, comandas y clientes sin desplazamiento horizontal a 360 px; ningún error de JavaScript en las pruebas.
- Durante la prueba se encontró y corrigió que el pago opcional se perdía si el detalle se refrescaba primero (ahora se encadenan con `mutateAsync`).
- Quedaron en la base, como datos de ejemplo, PED-000228 y PED-000229 (confirmados, requieren producción) y PED-000287 y PED-000288 (entregados).
