# 03 · Modelo de datos (Postgres en Supabase)

Este documento es la especificación. Las migraciones de `supabase/migrations/` la implementan por fases (cada fase indica qué tablas crea). Si una migración necesita apartarse de aquí, se actualiza primero este documento.

## Convenciones
- Esquema `public`. Tablas en plural y `snake_case`; claves primarias `id uuid default gen_random_uuid()`, salvo `perfiles` (usa el id de `auth.users`).
- Dinero `numeric(12,2)`; cantidades `numeric(12,3)` (hay materiales por kilo o metro).
- Auditoría en tablas de negocio: `creado_por uuid default auth.uid() references perfiles`, `creado_en timestamptz default now()`. En las escrituras de FastAPI, `creado_por` se envía explícito con el id del token.
- Códigos correlativos con secuencias: `PED-000123`, `LOT-000045`, `COMP-000067`, `CMP-000890` (comprobante).

## Diagrama
```mermaid
erDiagram
  perfiles ||--o{ movimientos_inventario : registra
  proveedores ||--o{ cotizaciones : ofrece
  materiales ||--o{ cotizaciones : cotizado
  proveedores ||--o{ compras : recibe
  compras ||--|{ compra_items : contiene
  compras ||--o{ recepciones : tiene
  recepciones ||--|{ recepcion_items : contiene
  materiales ||--o{ compra_items : ""
  productos ||--o{ recetas : usa
  materiales ||--o{ recetas : ""
  productos ||--o{ lotes : produce
  lotes ||--o{ lote_consumos : consume
  lotes ||--o{ mermas : genera
  productos ||--o{ metas_produccion : tiene
  clientes ||--o{ pedidos : hace
  pedidos ||--|{ pedido_items : contiene
  pedidos ||--o| comandas : genera
  comandas ||--o{ comanda_historial : registra
  pedidos ||--o{ pagos : recibe
  pedidos ||--o| ventas : origina
  ventas ||--|{ venta_items : contiene
  pedidos ||--o{ devoluciones : admite
  devoluciones ||--|{ devolucion_items : contiene
  mensajes_whatsapp }o--o| pedidos : crea
```

## Tipos
```sql
create type rol_usuario      as enum ('ADMINISTRADOR', 'TRABAJADOR');
create type estado_compra    as enum ('PENDIENTE', 'PARCIAL', 'RECIBIDA');
create type tipo_item        as enum ('MATERIAL', 'PRODUCTO');
create type tipo_movimiento  as enum ('ENTRADA', 'SALIDA', 'AJUSTE');
create type origen_movimiento as enum ('COMPRA', 'CONSUMO', 'PRODUCCION', 'MERMA', 'ENTREGA', 'DEVOLUCION', 'AJUSTE');
create type origen_lote      as enum ('PEDIDO', 'STOCK');
create type estado_lote      as enum ('EN_PROCESO', 'TERMINADO');
create type periodo_meta     as enum ('DIARIA', 'SEMANAL', 'MENSUAL');
create type tipo_alerta      as enum ('STOCK_MINIMO', 'RENOVACION_DISENO');
create type tipo_cliente     as enum ('MAYORISTA', 'MINORISTA');
create type origen_pedido    as enum ('WHATSAPP', 'MANUAL');
create type estado_pedido    as enum ('BORRADOR', 'CONFIRMADO', 'ENTREGADO', 'CANCELADO');
create type tipo_entrega     as enum ('INMEDIATA', 'PROGRAMADA');
create type estado_comanda   as enum ('PENDIENTE', 'REQUIERE_PRODUCCION', 'EN_ALISTAMIENTO', 'LISTA', 'ENTREGADA', 'CANCELADA');
create type medio_pago       as enum ('EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA');
create type destino_devolucion as enum ('REINGRESO', 'MERMA');
create type fuente_venta     as enum ('SISTEMA', 'HISTORICO');
```

## Funciones base (fase 0, `0001_base.sql`)
| Función | Uso |
| --- | --- |
| `public.set_actualizado_en()` | Trigger `before update` que fija `actualizado_en = now()`; reutilizable en cualquier tabla con esa columna. |
| `public.version_db()` | Prueba de humo de la fase 0: devuelve `version()`. Desde `0002` solo la ejecuta `authenticated` (Q-18). |

## Tablas
### Seguridad (fase 1)
```sql
create table perfiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null,
  correo text not null,
  rol rol_usuario not null default 'TRABAJADOR',
  activo boolean not null default false,
  creado_en timestamptz not null default now()
);

create table app_config (
  id smallint primary key default 1 check (id = 1),
  registro_auto_activo boolean not null default false
);
```
`0002_perfiles.sql` inserta la fila única `app_config (id = 1, registro_auto_activo = false)`; el seed de desarrollo la pone en `true` (Q-03).

Trigger `on_auth_user_created` → `public.crear_perfil_de_usuario()` (security definer): inserta el perfil con `nombre` de `raw_user_meta_data` (o la parte local del correo), rol `TRABAJADOR` y `activo = app_config.registro_auto_activo` (BR-002).

Funciones de apoyo para RLS (`security definer`, `stable`, `search_path = ''`): `public.es_activo()`, `public.es_admin()`.

### Catálogo e inventario (fase 2)
```sql
create table materiales (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  unidad text not null,
  stock_actual numeric(12,3) not null default 0 check (stock_actual >= 0),
  stock_minimo numeric(12,3) not null default 0 check (stock_minimo >= 0),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table productos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  nombre text not null,
  categoria text not null,
  precio_venta numeric(12,2) not null check (precio_venta > 0),
  stock_actual numeric(12,3) not null default 0 check (stock_actual >= 0),
  stock_reservado numeric(12,3) not null default 0 check (stock_reservado >= 0),
  es_impreso boolean not null default false,
  lotes_desde_cambio_diseno int not null default 0,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  check (stock_reservado <= stock_actual)
);

create table recetas (
  producto_id uuid references productos on delete cascade,
  material_id uuid references materiales,
  cantidad_por_unidad numeric(12,3) not null check (cantidad_por_unidad > 0),
  primary key (producto_id, material_id)
);

create table movimientos_inventario (
  id uuid primary key default gen_random_uuid(),
  tipo_item tipo_item not null,
  material_id uuid references materiales,
  producto_id uuid references productos,
  tipo tipo_movimiento not null,
  cantidad numeric(12,3) not null check (cantidad > 0),
  stock_resultante numeric(12,3) not null,
  motivo text,
  origen origen_movimiento not null,
  origen_id uuid,
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now(),
  check ((tipo_item = 'MATERIAL') = (material_id is not null and producto_id is null)),
  check ((tipo_item = 'PRODUCTO') = (producto_id is not null and material_id is null)),
  check (tipo <> 'AJUSTE' or length(trim(motivo)) > 0)
);
create index on movimientos_inventario (material_id, creado_en desc);
create index on movimientos_inventario (producto_id, creado_en desc);

create table alertas (
  id uuid primary key default gen_random_uuid(),
  tipo tipo_alerta not null,
  ref_id uuid not null,
  mensaje text not null,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);
-- BR-012: a lo sumo una alerta no leída por tipo y referencia (el servidor inserta con
-- `on conflict do nothing`, sin duplicados aunque dos movimientos sean simultáneos).
create unique index alertas_una_no_leida on alertas (tipo, ref_id) where not leida;

create view v_stock_productos with (security_invoker = true) as
  select p.*, p.stock_actual - p.stock_reservado as stock_disponible from productos p;
```
`0003_inventario.sql` crea además los enums `tipo_item`, `tipo_movimiento`, `origen_movimiento` y `tipo_alerta`, y añade CHECK de texto no vacío en códigos y nombres y `stock_resultante >= 0`. Materiales y productos no se borran (tienen historial): se desactivan con `activo`.

Movimientos manuales (`POST /inventario/movimientos`): se guardan con `origen = 'AJUSTE'` (no hay un origen "manual"); en un `AJUSTE`, `cantidad` es la diferencia absoluta con el stock anterior y `stock_resultante` el conteo físico (open-questions Q-31, Q-32).

### Compras (fase 3)
```sql
create table proveedores (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null,
  ruc char(11) unique check (ruc ~ '^[0-9]{11}$'),
  contacto_nombre text, telefono text, correo text,
  activo boolean not null default true
);
create table proveedor_materiales (
  proveedor_id uuid references proveedores on delete cascade,
  material_id uuid references materiales on delete cascade,
  primary key (proveedor_id, material_id)
);
create table cotizaciones (
  id uuid primary key default gen_random_uuid(),
  proveedor_id uuid not null references proveedores,
  material_id uuid not null references materiales,
  fecha date not null default current_date,
  precio_millar numeric(12,2) not null check (precio_millar > 0),
  precio_unitario numeric(12,4) generated always as (precio_millar / 1000) stored,
  evidencia_path text,
  creado_por uuid not null default auth.uid() references perfiles,
  creado_en timestamptz not null default now()
);
create sequence compras_seq;
create table compras (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default 'COMP-' || lpad(nextval('compras_seq')::text, 6, '0'),
  proveedor_id uuid not null references proveedores,
  fecha date not null default current_date,
  estado estado_compra not null default 'PENDIENTE',
  total numeric(12,2) not null,
  evidencia_path text,
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now()
);
create table compra_items (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references compras on delete cascade,
  material_id uuid not null references materiales,
  cantidad numeric(12,3) not null check (cantidad > 0),
  cantidad_recibida numeric(12,3) not null default 0 check (cantidad_recibida >= 0),
  precio_unitario numeric(12,4) not null check (precio_unitario >= 0),
  unique (compra_id, material_id)  -- la recepción identifica el ítem por material
);
create table recepciones (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references compras,
  observacion text,  -- recepción mayor a lo pendiente, confirmada por el usuario
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now()
);
create table recepcion_items (
  recepcion_id uuid references recepciones on delete cascade,
  material_id uuid references materiales,
  cantidad numeric(12,3) not null check (cantidad > 0),
  primary key (recepcion_id, material_id)
);
```

### Producción (fase 4)
```sql
create sequence lotes_seq;
create table lotes (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique default 'LOT-' || lpad(nextval('lotes_seq')::text, 6, '0'),
  producto_id uuid not null references productos,
  origen origen_lote not null,
  pedido_id uuid references pedidos,          -- FK agregada en 0006_pedidos.sql
  cantidad_planificada numeric(12,3) not null check (cantidad_planificada > 0),
  cantidad_producida numeric(12,3) check (cantidad_producida >= 0),
  causa_diferencia text,
  -- Planificado − producido (positivo = faltó). La guarda la base al registrar la producción.
  diferencia numeric(12,3) generated always as (cantidad_planificada - cantidad_producida) stored,
  estado estado_lote not null default 'EN_PROCESO',
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now(),
  terminado_en timestamptz,
  check ((origen = 'PEDIDO') = (pedido_id is not null)),
  check ((estado = 'TERMINADO') = (cantidad_producida is not null and terminado_en is not null))
);
create table lote_consumos (
  lote_id uuid references lotes on delete cascade,
  material_id uuid references materiales,
  cantidad_esperada numeric(12,3) not null check (cantidad_esperada > 0),
  cantidad_real numeric(12,3) check (cantidad_real >= 0),  -- nula hasta registrar el consumo
  primary key (lote_id, material_id)
);
create table mermas (
  id uuid primary key default gen_random_uuid(),
  lote_id uuid references lotes,
  tipo_item tipo_item not null,
  material_id uuid references materiales,
  producto_id uuid references productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  causa text not null check (length(trim(causa)) > 0),
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now(),
  -- un solo ítem, coherente con tipo_item (como movimientos_inventario)
  check ((tipo_item = 'MATERIAL') = (material_id is not null and producto_id is null)),
  check ((tipo_item = 'PRODUCTO') = (producto_id is not null and material_id is null))
);
create table metas_produccion (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references productos,
  periodo periodo_meta not null,
  cantidad numeric(12,3) not null check (cantidad > 0),
  vigente_desde date not null default current_date,
  unique (producto_id, periodo, vigente_desde)
);
```

### Pedidos y ventas (fase 5)
```sql
create table clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text unique check (telefono ~ '^\+51[0-9]{9}$'),  -- +51XXXXXXXXX
  tipo tipo_cliente not null default 'MINORISTA',
  direccion text,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
create sequence pedidos_seq;
create table pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default 'PED-' || lpad(nextval('pedidos_seq')::text, 6, '0'),
  cliente_id uuid references clientes,
  origen origen_pedido not null,
  estado estado_pedido not null default 'BORRADOR',
  tipo_entrega tipo_entrega not null default 'PROGRAMADA',
  fecha_entrega date,
  total numeric(12,2) not null default 0 check (total >= 0),
  saldo numeric(12,2) not null default 0 check (saldo >= 0),
  motivo_cancelacion text,
  texto_original text,
  creado_por uuid references perfiles,        -- nulo cuando lo crea el webhook
  creado_en timestamptz not null default now(),
  check (estado <> 'CANCELADO' or length(trim(motivo_cancelacion)) > 0),
  check (estado in ('BORRADOR', 'CANCELADO') or cliente_id is not null)  -- 0008, Q-76
);
create table pedido_items (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos on delete cascade,
  producto_id uuid not null references productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null check (precio_unitario >= 0),
  cantidad_reservada numeric(12,3) not null default 0,
  cantidad_entregada numeric(12,3) not null default 0,
  check (cantidad_reservada <= cantidad and cantidad_entregada <= cantidad),
  -- cantidad_reservada es acumulada: lo retenido en stock es reservada − entregada.
  check (cantidad_entregada <= cantidad_reservada),
  unique (pedido_id, producto_id)
);
create table comandas (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null unique references pedidos,
  prioridad int not null,  -- BR-023: 0 = inmediata; si no, aaaammdd de la fecha de entrega
  estado estado_comanda not null,
  actualizado_en timestamptz not null default now()
);
create index on comandas (estado, prioridad);
create table comanda_historial (
  id bigint generated always as identity primary key,
  comanda_id uuid not null references comandas on delete cascade,
  estado estado_comanda not null,
  creado_por uuid references perfiles,
  creado_en timestamptz not null default now()
);
create sequence comprobantes_seq;
create table pagos (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos,
  monto numeric(12,2) not null check (monto > 0),
  medio medio_pago not null,
  comprobante_numero text not null unique default 'CMP-' || lpad(nextval('comprobantes_seq')::text, 6, '0'),
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now()
);
create table ventas (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid unique references pedidos,
  cliente_id uuid references clientes,
  fecha date not null,
  total numeric(12,2) not null,
  fuente fuente_venta not null default 'SISTEMA'
);
create index on ventas (fecha, cliente_id);
create table venta_items (
  venta_id uuid references ventas on delete cascade,
  producto_id uuid references productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null,
  primary key (venta_id, producto_id)
);
create table devoluciones (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos,
  motivo text not null,
  creado_por uuid not null references perfiles,
  creado_en timestamptz not null default now()
);
create table devolucion_items (
  devolucion_id uuid references devoluciones on delete cascade,
  producto_id uuid references productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  destino destino_devolucion not null,
  primary key (devolucion_id, producto_id)
);
```

### WhatsApp (fase 6)
```sql
create table mensajes_whatsapp (
  id uuid primary key default gen_random_uuid(),
  wa_message_id text not null unique,          -- BR-021: idempotencia
  telefono text not null,
  texto text,
  pedido_id uuid references pedidos,
  recibido_en timestamptz not null default now()
);
-- índices: (telefono, recibido_en desc) para la ventana de Q-69; (pedido_id) para la burbuja.
```
Solo FastAPI escribe (`INSERT … ON CONFLICT (wa_message_id) DO NOTHING RETURNING`). `texto` guarda el texto o la etiqueta de BR-021 (`[audio]`…), sin hora; el borrador acumula las líneas con hora en `pedidos.texto_original`.

## Seguridad (RLS y privilegios)
Todas las tablas tienen RLS activado. FastAPI se conecta como `postgres` (no le aplica RLS) y aplica los permisos con `require_role`; el navegador usa el rol `authenticated`.

| Tabla | SELECT | INSERT / UPDATE / DELETE desde el navegador |
| --- | --- | --- |
| perfiles | propio, o todos si `es_admin()` | UPDATE solo de `nombre` en el propio (privilegio por columna); rol y activo solo por `PATCH /usuarios/{id}` |
| app_config | `es_admin()` | ninguno (se cambia por SQL) |
| materiales, productos | `es_activo()` | INSERT y UPDATE `es_admin()`, sin DELETE; **sin** privilegio sobre `stock_actual`, `stock_reservado`, `lotes_desde_cambio_diseno` (BR-013) |
| recetas, metas_produccion, proveedores, proveedor_materiales | `es_activo()` (proveedores: `es_admin()`) | `es_admin()` |
| cotizaciones, compras, compra_items | `es_admin()` (BR-004) | cotizaciones: `es_admin()` sin privilegio sobre `creado_por` ni `creado_en` (BR-029); compras y compra_items: ninguno (solo `POST /compras`) |
| recepciones, movimientos_inventario, lotes, lote_consumos, mermas, alertas, comandas, comanda_historial, pedidos, pedido_items, pagos, devoluciones | `es_activo()` | ninguno (solo FastAPI; sin privilegio de INSERT/UPDATE/DELETE para `authenticated`); alertas: UPDATE de `leida` |
| clientes | `es_activo()` | `es_activo()`; trigger impide cambiar `tipo` si no `es_admin()` (BR-020) |
| ventas, venta_items | `es_admin()` | ninguno |
| mensajes_whatsapp | `es_activo()` | ninguno |

**Storage**: bucket privado `evidencias` (5 MB, imágenes JPEG/PNG/WebP o PDF); subir, reemplazar y leer solo `es_admin()`; se muestran con URLs firmadas. Rutas: `cotizaciones/{id}.<ext>` (id de la cotización) y `compras/{id}.<ext>` (uuid generado antes de crear la compra, porque el navegador no escribe en `compras`; Q-38).

**Realtime**: publicación `supabase_realtime` con `comandas` y `pedidos`.

**El Trabajador y los precios de compra**: no lee `compras` ni `compra_items`. La recepción usa `GET /api/v1/compras/pendientes`, cuyo esquema de respuesta no tiene precios (RNF-02).
