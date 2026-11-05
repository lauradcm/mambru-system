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
- [ ] **3.5 Pantallas del Administrador (2 h).** Lista de compras con filtros por estado y fecha; modal "Registrar compra" con filas de materiales y total en vivo.
- [ ] **3.6 Recepción del Trabajador (2 h).** Pantalla "Recepción": compras pendientes, campo grande "Cantidad recibida" por material, aviso "La compra quedará como Parcial". Controles de 48 px.

## Criterios de aceptación
1. Una cotización de S/ 45.00 por millar muestra S/ 0.0450 por unidad.
2. Con token de Trabajador, ninguna respuesta (Supabase o API) contiene precios de compra ni cotizaciones.
3. Recibir 60 de 100 deja la compra en `PARCIAL` y suma 60 al stock; recibir los 40 restantes la deja en `RECIBIDA`.
4. Una recepción mayor a lo pendiente pide confirmación en la interfaz y queda registrada como observación.

## Tests mínimos
Backend: total de compra; recepción parcial y total; estado de la compra; `GET /compras/pendientes` sin campos de precio (validar el esquema); Trabajador en `POST /compras` → 403.
