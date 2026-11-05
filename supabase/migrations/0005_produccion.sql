-- 0005 · Producción (fase 4)
-- BR-014 (número correlativo y materiales esperados), BR-015/BR-016/BR-017 (consumo, producción
-- y mermas: los escribe FastAPI con inventario.service), BR-019 (metas). Especificación:
-- docs/03-data-model.md

create type public.origen_lote as enum ('PEDIDO', 'STOCK');
create type public.estado_lote as enum ('EN_PROCESO', 'TERMINADO');
create type public.periodo_meta as enum ('DIARIA', 'SEMANAL', 'MENSUAL');

create sequence public.lotes_seq;
create table public.lotes (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique
    default 'LOT-' || lpad(nextval('public.lotes_seq')::text, 6, '0'),
  producto_id uuid not null references public.productos,
  origen public.origen_lote not null,
  pedido_id uuid,  -- la FK a pedidos se agrega en la migración de la fase 5
  cantidad_planificada numeric(12,3) not null check (cantidad_planificada > 0),
  cantidad_producida numeric(12,3) check (cantidad_producida >= 0),
  causa_diferencia text,
  -- Planificado − producido (positivo = faltó). Nula hasta registrar la producción.
  diferencia numeric(12,3)
    generated always as (cantidad_planificada - cantidad_producida) stored,
  estado public.estado_lote not null default 'EN_PROCESO',
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now(),
  terminado_en timestamptz,
  -- Un lote de pedido nombra su pedido; uno de stock no.
  check ((origen = 'PEDIDO') = (pedido_id is not null)),
  -- Terminado ⇔ tiene lo producido y la fecha de término.
  check ((estado = 'TERMINADO') = (cantidad_producida is not null and terminado_en is not null))
);
create index on public.lotes (estado, creado_en desc);
create index on public.lotes (producto_id, terminado_en);
create index on public.lotes (pedido_id) where pedido_id is not null;

create table public.lote_consumos (
  lote_id uuid references public.lotes on delete cascade,
  material_id uuid references public.materiales,
  cantidad_esperada numeric(12,3) not null check (cantidad_esperada > 0),
  cantidad_real numeric(12,3) check (cantidad_real >= 0),  -- nula hasta registrar el consumo
  primary key (lote_id, material_id)
);
create index on public.lote_consumos (material_id);

create table public.mermas (
  id uuid primary key default gen_random_uuid(),
  lote_id uuid references public.lotes,
  tipo_item public.tipo_item not null,
  material_id uuid references public.materiales,
  producto_id uuid references public.productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  -- BR-017: toda merma explica su causa.
  causa text not null check (length(trim(causa)) > 0),
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now(),
  check ((tipo_item = 'MATERIAL') = (material_id is not null and producto_id is null)),
  check ((tipo_item = 'PRODUCTO') = (producto_id is not null and material_id is null))
);
create index on public.mermas (creado_en desc);
create index on public.mermas (lote_id) where lote_id is not null;

create table public.metas_produccion (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references public.productos,
  periodo public.periodo_meta not null,
  cantidad numeric(12,3) not null check (cantidad > 0),
  vigente_desde date not null default current_date,
  unique (producto_id, periodo, vigente_desde)
);

-- RLS
alter table public.lotes enable row level security;
alter table public.lote_consumos enable row level security;
alter table public.mermas enable row level security;
alter table public.metas_produccion enable row level security;

-- Lotes, consumos y mermas cambian stock: solo los escribe FastAPI.
create policy "lotes: ver si está activo"
  on public.lotes for select to authenticated using ((select public.es_activo()));
create policy "lote_consumos: ver si está activo"
  on public.lote_consumos for select to authenticated using ((select public.es_activo()));
create policy "mermas: ver si está activo"
  on public.mermas for select to authenticated using ((select public.es_activo()));

create policy "metas: ver si está activo"
  on public.metas_produccion for select to authenticated using ((select public.es_activo()));
create policy "metas: crear si es admin"
  on public.metas_produccion for insert to authenticated
  with check ((select public.es_admin()));
create policy "metas: editar si es admin"
  on public.metas_produccion for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "metas: borrar si es admin"
  on public.metas_produccion for delete to authenticated using ((select public.es_admin()));

-- Privilegios. Supabase concede todo por defecto a anon y authenticated: se parte de cero.
revoke all on public.lotes, public.lote_consumos, public.mermas, public.metas_produccion
  from anon, authenticated;
revoke all on sequence public.lotes_seq from anon, authenticated;

grant select on public.lotes, public.lote_consumos, public.mermas, public.metas_produccion
  to authenticated;
grant insert (producto_id, periodo, cantidad, vigente_desde),
  update (producto_id, periodo, cantidad, vigente_desde), delete
  on public.metas_produccion to authenticated;
