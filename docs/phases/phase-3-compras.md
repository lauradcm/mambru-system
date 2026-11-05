# Fase 3 · Compras

**Objetivo:** proveedores, cotizaciones con evidencia y comparación de precios, compras y recepción sin precios para el Trabajador.

**Depende de:** fase 2. **Casos de uso:** CUS-04 a CUS-08. **RNF:** 02, 14.
**Reglas:** BR-004, BR-006, BR-007, BR-008, BR-029.
**Fuera:** órdenes de compra automáticas.

## Archivos
`supabase/migrations/0004_compras.sql`, `backend/app/features/compras/`, `frontend/src/features/compras/`.

## Tareas
- [x] **3.1 Migración (2 h).** `proveedores`, `proveedor_materiales`, `cotizaciones` (precio unitario generado, BR-006), `compras`, `compra_items`, `recepciones`, `recepcion_items`, RLS (solo Administrador en cotizaciones y compras). Bucket privado `evidencias` con sus políticas.
- [x] **3.2 Proveedores (2 h).** CRUD con Supabase: lista, formulario con materiales que ofrece, desactivar.
- [x] **3.3 Cotizaciones (2–3 h).** Registro con imagen de evidencia (subida a Storage desde el service), tabla por proveedor, comparación ordenada por precio unitario y gráfico "Historial de precio" por material (CUS-06).
- [x] **3.4 Compras en API (2 h).** `POST /compras` calcula el total; `GET /compras/pendientes` sin precios; `POST /compras/{id}/recepciones` en una transacción: inserta la recepción, suma `cantidad_recibida`, llama a `inventario.service.entrada` por ítem y actualiza el estado (BR-007, BR-008).
- [x] **3.5 Pantallas del Administrador (2 h).** Lista de compras con filtros por estado y fecha; modal "Registrar compra" con filas de materiales y total en vivo.
- [x] **3.6 Recepción del Trabajador (2 h).** Pantalla "Recepción": compras pendientes, campo grande "Cantidad recibida" por material, aviso "La compra quedará como Parcial". Controles de 48 px.

## Criterios de aceptación
1. Una cotización de S/ 45.00 por millar muestra S/ 0.0450 por unidad.
2. Con token de Trabajador, ninguna respuesta (Supabase o API) contiene precios de compra ni cotizaciones.
3. Recibir 60 de 100 deja la compra en `PARCIAL` y suma 60 al stock; recibir los 40 restantes la deja en `RECIBIDA`.
4. Una recepción mayor a lo pendiente pide confirmación en la interfaz y queda registrada como observación.

## Tests mínimos
Backend: total de compra; recepción parcial y total; estado de la compra; `GET /compras/pendientes` sin campos de precio (validar el esquema); Trabajador en `POST /compras` → 403.

## Cierre (2026-11-05)
Contra el proyecto Supabase en la nube (R-04, Q-35): `npm run db:push` (aplicó `0004_compras.sql`; después, sin migraciones pendientes y seed idempotente: `compras_seq` no avanza al repetirlo) y `npm run db:types` sin diferencias. `npm run check` en verde (49 tests de frontend, 88 de backend). Navegador: Playwright + Chromium fuera del proyecto con `npm run dev`, Administrador a 1440 px y Trabajador a 360 px.

Prueba real: el Administrador registró COMP-000036 (Insumos Gráficos del Sur, 100 pliegos de cartulina, total en pantalla S/ 79.00 = total del servidor 79) con una imagen de evidencia, subida a `compras/<uuid>.png` y vista en el detalle con URL firmada. El Trabajador la recibió en dos partes: 60 (cartulina 170 → 230, aviso "La compra quedará como Parcial", estado PARCIAL) y 40 (230 → 270, RECIBIDA). Cada parte dejó un movimiento ENTRADA con origen COMPRA.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `test_br006_precio_unitario_es_millar_entre_mil` (columna generada: 45.00 → 0.0450) y `test_br006_precio_unitario_no_se_puede_escribir`. En la interfaz: `CotizacionModal.test` (escribir 45.00 muestra S/ 0.0450 y el precio unitario no se envía) y `precio.test`. En el navegador, "Comparar" muestra los unitarios del seed (p. ej., S/ 0.0450 para las hojas bond). | Cumplido |
| 2 | Supabase: `test_br004_rest_trabajador_no_ve_precios` (REST con el token real del Trabajador → `[]` en cotizaciones, compras, compra_items y proveedores) y `test_br004_trabajador_no_lee_precios_de_compra` (SQL como `authenticated`). API: `test_rnf02_esquema_de_pendientes_sin_precios` (OpenAPI) y `test_rnf02_respuesta_de_pendientes_sin_precios` (ninguna clave con "precio" ni "total"). Navegador: 29 respuestas de `/rest/v1` y `/api/v1` del Trabajador sin `precio_unitario`, `precio_millar` ni `total`; `/compras` → "Acceso restringido"; `RecepcionForm.test` sin "S/" ni "precio". | Cumplido |
| 3 | `test_br007_br008_recepcion_parcial_queda_parcial_y_suma_stock` (60 de 100 → PARCIAL, stock +60, movimiento COMPRA con `origen_id` = recepción) y `test_br007_recibir_el_resto_deja_la_compra_recibida` (40 → RECIBIDA, +40). En el navegador, la prueba real de arriba. | Cumplido |
| 4 | `RecepcionForm.test` (120 de 100 abre la confirmación y se envía con `confirmar_exceso`), `test_br007_exceso_sin_confirmar_responde_400_sin_cambios` y `test_br007_exceso_confirmado_queda_en_observacion`. En el navegador, COMP-000037 (20 rollos de cinta): se escribió 25, apareció "Recibiste más de lo que faltaba… (faltaban 20)", y tras "Sí, registrar" la recepción guardó "Recepción mayor a lo pendiente. Cinta de embalaje 48 mm: se recibieron 25 rollo y faltaban 20." (cinta 24 → 49). | Cumplido |

Otras comprobaciones:
- `test_br007_compra_recibida_no_admite_mas_recepciones`, `test_br004_trabajador_no_registra_compras` (403) y `test_br029_total_lo_calcula_el_servidor` (un `total` enviado por el cliente se ignora).
- En Recepción, los campos y botones del Trabajador miden 48 px y el texto es de 16 px. Compras, Cotizaciones y Recepción no tienen desplazamiento horizontal a 360 px.
- No hubo errores de JavaScript.
