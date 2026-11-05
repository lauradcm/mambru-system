# Fase 5 · Pedidos, comandas y ventas

**Objetivo:** el ciclo completo del pedido manual: clientes, pedido, confirmación con reserva atómica, tablero de comandas en tiempo real, entrega con venta, pagos con comprobante interno, cancelación y devoluciones.

**Depende de:** fases 2 y 4. **Casos de uso:** CUS-20, 21, 23 a 29. **RNF:** 05, 07, 10, 11, 14.
**Reglas:** BR-016 (reserva por lote de pedido), BR-020, BR-022 a BR-028.
**Fuera:** pedidos desde WhatsApp (fase 6).

## Archivos
`supabase/migrations/0006_pedidos.sql`, `backend/app/features/pedidos/`, `frontend/src/features/pedidos/`.

## Tareas
- [x] **5.1 Migración (2 h).** `clientes` (trigger BR-020), `pedidos`, `pedido_items`, `comandas`, `comanda_historial`, `pagos`, `ventas`, `venta_items`, `devoluciones`, `devolucion_items`, FK `lotes.pedido_id`, RLS y publicación Realtime de `comandas` y `pedidos`.
- [ ] **5.2 Clientes (2 h).** CRUD con Supabase, clasificación solo para Administrador, historial de compras del cliente (CUS-21).
- [x] **5.3 Crear y editar pedido en API (2 h).** `POST /pedidos` y `PUT /pedidos/{id}` (solo `BORRADOR`), precios tomados del producto, total calculado.
- [x] **5.4 Confirmar pedido (2–3 h).** `POST /pedidos/{id}/confirmar` en una transacción: reserva por ítem con `inventario.service.reservar`, crea la comanda con prioridad (BR-023) y estado según faltantes (BR-022). Validador de transiciones único en `pedidos/service.py` (BR-024).
- [x] **5.5 Comandas (2 h).** `POST /comandas/{id}/estado`, con historial. Conecta `produccion.service.registrar_produccion` para reservar lo producido y pasar la comanda a `EN_ALISTAMIENTO` cuando el lote es de origen pedido.
- [ ] **5.6 Entrega, pago, cancelación, devolución (3 h).** Endpoints de `04-api-contracts.md`, cada uno en una transacción (BR-025 a BR-028). El comprobante es un PDF simple o una vista imprimible con la leyenda de RN-07.
- [ ] **5.7 Lista y formulario de pedido (2–3 h).** Pestañas por estado, nuevo pedido con buscador de cliente, filas con disponibilidad en vivo ("Disponible: 120" o "Faltan 30, requiere producción"), entrega inmediata o programada.
- [ ] **5.8 Tablero de comandas (2–3 h).** Kanban de 5 columnas con suscripción Realtime (las tarjetas se mueven solas), animación `layout` de Motion, acciones directas por tarjeta para el Trabajador.
- [ ] **5.9 Entrega y pago (2 h).** Pantalla "Registrar entrega" con pago opcional y comprobante.

## Criterios de aceptación
1. Dos pedidos simultáneos por el último stock: solo uno lo reserva; el otro queda en `REQUIERE_PRODUCCION` (RNF-07).
2. Cancelar un pedido confirmado libera lo reservado; un pedido entregado no se puede cancelar.
3. Al confirmar un pedido en un navegador, la comanda aparece en el tablero abierto en otro navegador sin recargar.
4. Entregar descuenta stock físico y reservado, crea la venta y el saldo queda en total − pagos.
5. El Trabajador no puede cambiar la clasificación de un cliente.
6. Confirmar pedido, consultar stock y registrar entrega responden en menos de 3 s (medición manual con Postman; la de carga va en la fase 8).

## Tests mínimos
Backend: confirmación con y sin stock, concurrencia, cada transición válida e inválida, entrega total y parcial, pago y saldo, cancelación con liberación, devolución con reingreso y con merma, trigger de clasificación.
