-- 0003 · Catálogo e inventario (fase 2)
-- BR-009 (stock >= 0, reservado <= actual), BR-010 (movimientos inmutables, motivo en AJUSTE),
-- BR-011 (v_stock_productos), BR-012 (alertas sin duplicado), BR-013 (columnas de stock solo
-- las escribe el servidor). Especificación: docs/03-data-model.md

create type public.tipo_item as enum ('MATERIAL', 'PRODUCTO');
create type public.tipo_movimiento as enum ('ENTRADA', 'SALIDA', 'AJUSTE');
create type public.origen_movimiento as enum (
  'COMPRA', 'CONSUMO', 'PRODUCCION', 'MERMA', 'ENTREGA', 'DEVOLUCION', 'AJUSTE'
);
create type public.tipo_alerta as enum ('STOCK_MINIMO', 'RENOVACION_DISENO');

create table public.materiales (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (length(trim(codigo)) > 0),
  nombre text not null check (length(trim(nombre)) > 0),
  unidad text not null check (length(trim(unidad)) > 0),
  stock_actual numeric(12,3) not null default 0 check (stock_actual >= 0),
  stock_minimo numeric(12,3) not null default 0 check (stock_minimo >= 0),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (length(trim(codigo)) > 0),
  nombre text not null check (length(trim(nombre)) > 0),
  categoria text not null check (length(trim(categoria)) > 0),
  precio_venta numeric(12,2) not null check (precio_venta > 0),
  stock_actual numeric(12,3) not null default 0 check (stock_actual >= 0),
  stock_reservado numeric(12,3) not null default 0 check (stock_reservado >= 0),
  es_impreso boolean not null default false,
  lotes_desde_cambio_diseno int not null default 0 check (lotes_desde_cambio_diseno >= 0),
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  check (stock_reservado <= stock_actual)
);

create table public.recetas (
  producto_id uuid references public.productos on delete cascade,
  material_id uuid references public.materiales,
  cantidad_por_unidad numeric(12,3) not null check (cantidad_por_unidad > 0),
  primary key (producto_id, material_id)
);
create index on public.recetas (material_id);

create table public.movimientos_inventario (
  id uuid primary key default gen_random_uuid(),
  tipo_item public.tipo_item not null,
  material_id uuid references public.materiales,
  producto_id uuid references public.productos,
  tipo public.tipo_movimiento not null,
  cantidad numeric(12,3) not null check (cantidad > 0),
  stock_resultante numeric(12,3) not null check (stock_resultante >= 0),
  motivo text,
  origen public.origen_movimiento not null,
  origen_id uuid,
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now(),
  -- Un solo ítem por movimiento, coherente con tipo_item.
  check ((tipo_item = 'MATERIAL') = (material_id is not null and producto_id is null)),
  check ((tipo_item = 'PRODUCTO') = (producto_id is not null and material_id is null)),
  -- BR-010: toda corrección explica su motivo.
  check (tipo <> 'AJUSTE' or length(trim(motivo)) > 0)
);
create index on public.movimientos_inventario (material_id, creado_en desc);
create index on public.movimientos_inventario (producto_id, creado_en desc);
create index on public.movimientos_inventario (creado_en desc);

create table public.alertas (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_alerta not null,
  ref_id uuid not null,
  mensaje text not null,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);
-- BR-012: a lo sumo una alerta no leída por tipo y referencia; el servidor inserta con
-- `on conflict do nothing`, así dos movimientos simultáneos no la duplican.
create unique index alertas_una_no_leida on public.alertas (tipo, ref_id) where not leida;
create index on public.alertas (creado_en desc) where not leida;

-- BR-011: disponible = físico − reservado.
create view public.v_stock_productos with (security_invoker = true) as
  select p.*, p.stock_actual - p.stock_reservado as stock_disponible
  from public.productos p;

-- RLS
alter table public.materiales enable row level security;
alter table public.productos enable row level security;
alter table public.recetas enable row level security;
alter table public.movimientos_inventario enable row level security;
alter table public.alertas enable row level security;

create policy "materiales: ver si está activo"
  on public.materiales for select to authenticated using ((select public.es_activo()));
create policy "materiales: crear si es admin"
  on public.materiales for insert to authenticated with check ((select public.es_admin()));
create policy "materiales: editar si es admin"
  on public.materiales for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

create policy "productos: ver si está activo"
  on public.productos for select to authenticated using ((select public.es_activo()));
create policy "productos: crear si es admin"
  on public.productos for insert to authenticated with check ((select public.es_admin()));
create policy "productos: editar si es admin"
  on public.productos for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

create policy "recetas: ver si está activo"
  on public.recetas for select to authenticated using ((select public.es_activo()));
create policy "recetas: crear si es admin"
  on public.recetas for insert to authenticated with check ((select public.es_admin()));
create policy "recetas: editar si es admin"
  on public.recetas for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "recetas: quitar material si es admin"
  on public.recetas for delete to authenticated using ((select public.es_admin()));

-- BR-010: solo lectura desde el navegador; los escribe FastAPI.
create policy "movimientos: ver si está activo"
  on public.movimientos_inventario for select to authenticated
  using ((select public.es_activo()));

create policy "alertas: ver si está activo"
  on public.alertas for select to authenticated using ((select public.es_activo()));
create policy "alertas: marcar como leída si está activo"
  on public.alertas for update to authenticated
  using ((select public.es_activo())) with check ((select public.es_activo()));

-- Privilegios. Supabase concede todo por defecto a anon y authenticated: se parte de cero.
revoke all on public.materiales, public.productos, public.recetas,
  public.movimientos_inventario, public.alertas, public.v_stock_productos
  from anon, authenticated;

grant select on public.materiales, public.productos, public.recetas,
  public.movimientos_inventario, public.alertas, public.v_stock_productos
  to authenticated;

-- BR-013: sin privilegio sobre stock_actual, stock_reservado ni lotes_desde_cambio_diseno.
-- Materiales y productos no se borran (tienen historial); se desactivan con `activo`.
grant insert (codigo, nombre, unidad, stock_minimo, activo),
  update (codigo, nombre, unidad, stock_minimo, activo)
  on public.materiales to authenticated;
grant insert (codigo, nombre, categoria, precio_venta, es_impreso, activo),
  update (codigo, nombre, categoria, precio_venta, es_impreso, activo)
  on public.productos to authenticated;
grant insert, update (cantidad_por_unidad), delete on public.recetas to authenticated;

-- BR-012: el navegador solo marca la alerta como leída.
grant update (leida) on public.alertas to authenticated;
