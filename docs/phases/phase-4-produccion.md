# Fase 4 · Producción

**Objetivo:** registrar lotes con materiales esperados según receta, consumo real, producción con ingreso al almacén, mermas, alerta de renovación de diseño y avance frente a la meta.

**Depende de:** fase 2. **Casos de uso:** CUS-14 a CUS-19. **RNF:** 07, 09.
**Reglas:** BR-014, BR-015, BR-016 (la parte de reservar para la comanda se completa en la fase 5), BR-017, BR-018, BR-019.
**Fuera:** planificación automática de producción.

## Archivos
`supabase/migrations/0005_produccion.sql`, `backend/app/features/produccion/`, `frontend/src/features/produccion/`.

## Tareas
- [x] **4.1 Migración (1–2 h).** `lotes` (sin FK a pedidos aún), `lote_consumos`, `mermas`, `metas_produccion`, RLS.
- [ ] **4.2 Lotes en API (2–3 h).** `POST /lotes` calcula materiales esperados con la receta, devuelve faltantes sin bloquear, incrementa `lotes_desde_cambio_diseno` si el producto es impreso y, al llegar a 2, crea la alerta `RENOVACION_DISENO` (BR-018). `POST /lotes/{id}/consumo` (BR-015) y `POST /lotes/{id}/produccion` (BR-016) usan `inventario.service`.
- [ ] **4.3 Mermas y avance (1–2 h).** `POST /mermas` (BR-017); `GET /produccion/avance` (BR-019).
- [ ] **4.4 Pantalla de producción (2 h).** Tarjetas de resumen, tabla de lotes con diferencia y origen, gráfico "Avance frente a la meta" con selector de periodo. Metas con CRUD directo (Administrador).
- [ ] **4.5 Nuevo lote, paso a paso (2–3 h).** Producto y cantidad → origen → materiales esperados con campo "Cantidad usada" y aviso de faltantes. Pensado para tableta.
- [ ] **4.6 Registrar producción (1–2 h).** Cantidad elaborada, diferencia en vivo, causa y opción "Registrar merma" si es menor.
- [ ] **4.7 Acción "Diseño renovado" (1 h).** En el detalle de producto, el Administrador reinicia el contador al cambiar el diseño (endpoint pequeño en inventario o produccion; documentarlo en `04-api-contracts.md`).

## Criterios de aceptación
1. Un lote de 100 de un producto cuya receta pide 2 hojas por unidad espera 200 hojas.
2. Registrar el consumo descuenta los materiales; si no alcanza, responde 409 sin cambios parciales.
3. Registrar 95 de 100 suma 95 al stock y guarda la diferencia de 5 con su causa.
4. El segundo lote de un producto impreso genera la alerta "Renovar diseño".
5. El avance mensual coincide con la suma de lotes terminados del mes ÷ meta mensual.

## Tests mínimos
Backend: materiales esperados, consumo con y sin stock, producción y diferencia, merma, alerta de renovación en el segundo lote, cálculo de avance.
