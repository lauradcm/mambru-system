# Fase 4 · Producción

**Objetivo:** registrar lotes con materiales esperados según receta, consumo real, producción con ingreso al almacén, mermas, alerta de renovación de diseño y avance frente a la meta.

**Depende de:** fase 2. **Casos de uso:** CUS-14 a CUS-19. **RNF:** 07, 09.
**Reglas:** BR-014, BR-015, BR-016 (la parte de reservar para la comanda se completa en la fase 5), BR-017, BR-018, BR-019.
**Fuera:** planificación automática de producción.

## Archivos
`supabase/migrations/0005_produccion.sql`, `backend/app/features/produccion/`, `frontend/src/features/produccion/`.

## Tareas
- [x] **4.1 Migración (1–2 h).** `lotes` (sin FK a pedidos aún), `lote_consumos`, `mermas`, `metas_produccion`, RLS.
- [x] **4.2 Lotes en API (2–3 h).** `POST /lotes` calcula materiales esperados con la receta, devuelve faltantes sin bloquear, incrementa `lotes_desde_cambio_diseno` si el producto es impreso y, al llegar a 2, crea la alerta `RENOVACION_DISENO` (BR-018). `POST /lotes/{id}/consumo` (BR-015) y `POST /lotes/{id}/produccion` (BR-016) usan `inventario.service`.
- [x] **4.3 Mermas y avance (1–2 h).** `POST /mermas` (BR-017); `GET /produccion/avance` (BR-019).
- [x] **4.4 Pantalla de producción (2 h).** Tarjetas de resumen, tabla de lotes con diferencia y origen, gráfico "Avance frente a la meta" con selector de periodo. Metas con CRUD directo (Administrador).
- [x] **4.5 Nuevo lote, paso a paso (2–3 h).** Producto y cantidad → origen → materiales esperados con campo "Cantidad usada" y aviso de faltantes. Pensado para tableta.
- [x] **4.6 Registrar producción (1–2 h).** Cantidad elaborada, diferencia en vivo, causa y opción "Registrar merma" si es menor.
- [x] **4.7 Acción "Diseño renovado" (1 h).** En el detalle de producto, el Administrador reinicia el contador al cambiar el diseño (endpoint pequeño en inventario o produccion; documentarlo en `04-api-contracts.md`).

## Criterios de aceptación
1. Un lote de 100 de un producto cuya receta pide 2 hojas por unidad espera 200 hojas.
2. Registrar el consumo descuenta los materiales; si no alcanza, responde 409 sin cambios parciales.
3. Registrar 95 de 100 suma 95 al stock y guarda la diferencia de 5 con su causa.
4. El segundo lote de un producto impreso genera la alerta "Renovar diseño".
5. El avance mensual coincide con la suma de lotes terminados del mes ÷ meta mensual.

## Tests mínimos
Backend: materiales esperados, consumo con y sin stock, producción y diferencia, merma, alerta de renovación en el segundo lote, cálculo de avance.

## Cierre (2026-11-05)
Contra el proyecto Supabase en la nube (R-04, Q-35): `npm run db:push` (aplicó `0005_produccion.sql`; después, sin migraciones pendientes y seed idempotente: siguen 3 lotes del seed y no se duplican metas, consumos ni movimientos) y `npm run db:types` sin diferencias. `npm run check` en verde (54 tests de frontend, 127 de backend). Navegador: Playwright + Chromium fuera del proyecto con `npm run dev`; Trabajador a 768 px (tableta) y Administrador a 1440 px.

Prueba real del Trabajador: "Nuevo lote" de 20 "Bolsa kraft impresa con logo" en 3 pasos (controles de 48 px). En el paso 3 aparecieron los esperados (40 asas, 10 pliegos de kraft, 0.2 kg de pegamento y 0.1 l de tinta) sin aviso, porque alcanzaba. Se creó LOT-000209 y el consumo venía precargado con lo esperado. Al registrar 19 elaborados apareció "Faltan 1", luego se llenó la causa y el lote quedó terminado. En Inventario: kraft 775 → 765, asas 900 → 860, pegamento 1.5 → 1.3, tinta 1.95 → 1.85 y la bolsa 170 → 189. Hay un movimiento SALIDA/CONSUMO por material y uno ENTRADA/PRODUCCION de 19. Con 200 "Block de notas impreso", el paso 3 mostró "Faltan materiales" (cartulina, hojas, pegamento y tinta) y dejaba crear el lote igual.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `test_br014_lote_de_100_con_receta_de_2_hojas_espera_200` (API: 200 hojas esperadas, `cantidad_real` nula, faltante informado sin tocar stock) y `esperados.test` (vista previa del paso 3). | Cumplido |
| 2 | `test_br015_consumo_descuenta_los_materiales` (stock y movimiento SALIDA/CONSUMO con `origen_id` = lote) y `test_br015_consumo_sin_stock_responde_409_sin_cambios` (la cola alcanzaba y va primero: ni ella, ni `cantidad_real`, ni movimientos quedan aplicados). También: consumo repetido → 400. En el navegador, los materiales bajaron lo consumido. | Cumplido |
| 3 | `test_br016_registrar_95_de_100_suma_95_y_guarda_la_diferencia` (stock +95, `diferencia` 5, causa guardada, TERMINADO con `terminado_en`), `test_br016_produccion_menor_sin_causa_responde_400`, `test_br016_produccion_sin_consumo_responde_400` y `ProduccionForm.test` (diferencia en vivo y campo "Causa" solo si es menor). En el navegador: 19 de 20, diferencia 1 con su causa. | Cumplido |
| 4 | `test_br018_alerta_de_renovacion_en_el_segundo_lote_impreso` (el primero no; el segundo sí; el tercero no la duplica) y `test_br018_producto_no_impreso_no_cuenta_lotes`. En el navegador, el lote de la bolsa impresa (2.º desde el diseño) creó "Renovar diseño de Bolsa kraft impresa con logo: ya van 2 lotes…", visible en la campana del Administrador; "Diseño renovado" en el detalle dejó el contador en 0 y la alerta leída (`test_br018_diseno_renovado_*`). | Cumplido |
| 5 | `test_br019_avance_mensual_con_datos_fijos` ((150 + 100) ÷ 500 = 50 %: excluye el lote del 31/10 a las 23:30 de Lima, el lote en proceso y la meta futura) y `test_br019_periodos_en_hora_de_lima` (día, semana lunes–domingo, mes). En el navegador, "Bolsa kraft impresa con logo: 3.5 %, 69 de 2,000", igual a la suma en la base de lotes terminados del mes (50 + 19) ÷ meta mensual 2000. | Cumplido |

Otras comprobaciones:
- `test_origen_pedido_sin_pedido_id_se_rechaza` (422 en ambos sentidos), `test_br017_merma_sin_causa_se_rechaza` (422, sin cambios), `test_br009_merma_mayor_al_stock_responde_409`, Trabajador en `/produccion/avance` y en `diseno-renovado` → 403.
- SQL: ni el Administrador ni el Trabajador escriben lotes, consumos ni mermas desde el navegador; las metas solo las escribe el Administrador.
- Producción a 360 px (Trabajador) y a 1440 px (Administrador) sin desplazamiento horizontal ni errores de JavaScript.
