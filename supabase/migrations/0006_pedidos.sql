-- 0006 · Pedidos, comandas y ventas (fase 5)
-- BR-020 (clasificación de clientes: trigger), BR-022 a BR-028 (los escribe FastAPI), BR-029.
-- Especificación: docs/03-data-model.md

create type public.tipo_cliente as enum ('MAYORISTA', 'MINORISTA');
create type public.origen_pedido as enum ('WHATSAPP', 'MANUAL');
create type public.estado_pedido as enum ('BORRADOR', 'CONFIRMADO', 'ENTREGADO', 'CANCELADO');
create type public.tipo_entrega as enum ('INMEDIATA', 'PROGRAMADA');
-- CANCELADA: solo al cancelar el pedido; no aparece en el tablero (decisión de la fase 5).
create type public.estado_comanda as enum (
  'PENDIENTE', 'REQUIERE_PRODUCCION', 'EN_ALISTAMIENTO', 'LISTA', 'ENTREGADA', 'CANCELADA'
);
create type public.medio_pago as enum ('EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA');
create type public.destino_devolucion as enum ('REINGRESO', 'MERMA');
create type public.fuente_venta as enum ('SISTEMA', 'HISTORICO');

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(trim(nombre)) > 0),
  telefono text unique check (telefono ~ '^\+51[0-9]{9}$'),
  tipo public.tipo_cliente not null default 'MINORISTA',
  direccion text,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create sequence public.pedidos_seq;
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique
    default 'PED-' || lpad(nextval('public.pedidos_seq')::text, 6, '0'),
  cliente_id uuid references public.clientes,
  origen public.origen_pedido not null,
  estado public.estado_pedido not null default 'BORRADOR',
  tipo_entrega public.tipo_entrega not null default 'PROGRAMADA',
  fecha_entrega date,
  total numeric(12,2) not null default 0 check (total >= 0),
  saldo numeric(12,2) not null default 0 check (saldo >= 0),
  motivo_cancelacion text,
  texto_original text,
  creado_por uuid references public.perfiles,  -- nulo cuando lo crea el webhook (fase 6)
  creado_en timestamptz not null default now(),
  check (estado <> 'CANCELADO' or length(trim(motivo_cancelacion)) > 0),
  check (estado = 'BORRADOR' or cliente_id is not null),
  check (saldo <= total)
);
create index on public.pedidos (estado, creado_en desc);
create index on public.pedidos (cliente_id);

create table public.pedido_items (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos on delete cascade,
  producto_id uuid not null references public.productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null check (precio_unitario >= 0),
  cantidad_reservada numeric(12,3) not null default 0 check (cantidad_reservada >= 0),
  cantidad_entregada numeric(12,3) not null default 0 check (cantidad_entregada >= 0),
  check (cantidad_reservada <= cantidad and cantidad_entregada <= cantidad),
  -- cantidad_reservada es acumulada: lo retenido en stock es reservada − entregada.
  check (cantidad_entregada <= cantidad_reservada),
  unique (pedido_id, producto_id)
);
create index on public.pedido_items (producto_id);

create table public.comandas (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null unique references public.pedidos,
  prioridad int not null,  -- BR-023: 0 = inmediata; si no, aaaammdd de la fecha de entrega
  estado public.estado_comanda not null,
  actualizado_en timestamptz not null default now()
);
create index on public.comandas (estado, prioridad);
create trigger comandas_actualizado_en before update on public.comandas
  for each row execute function public.set_actualizado_en();

create table public.comanda_historial (
  id bigint generated always as identity primary key,
  comanda_id uuid not null references public.comandas on delete cascade,
  estado public.estado_comanda not null,
  creado_por uuid references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.comanda_historial (comanda_id, creado_en);

create sequence public.comprobantes_seq;
create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos,
  monto numeric(12,2) not null check (monto > 0),
  medio public.medio_pago not null,
  comprobante_numero text not null unique
    default 'CMP-' || lpad(nextval('public.comprobantes_seq')::text, 6, '0'),
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.pagos (pedido_id, creado_en);

create table public.ventas (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid unique references public.pedidos,
  cliente_id uuid references public.clientes,
  fecha date not null,
  total numeric(12,2) not null check (total >= 0),
  fuente public.fuente_venta not null default 'SISTEMA'
);
create index on public.ventas (fecha, cliente_id);

create table public.venta_items (
  venta_id uuid references public.ventas on delete cascade,
  producto_id uuid references public.productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null,
  primary key (venta_id, producto_id)
);

create table public.devoluciones (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos,
  motivo text not null check (length(trim(motivo)) > 0),
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.devoluciones (pedido_id);

create table public.devolucion_items (
  devolucion_id uuid references public.devoluciones on delete cascade,
  producto_id uuid references public.productos,
  cantidad numeric(12,3) not null check (cantidad > 0),
  destino public.destino_devolucion not null,
  primary key (devolucion_id, producto_id)
);

-- Los lotes de origen PEDIDO ya guardaban pedido_id (fase 4); ahora con su FK.
alter table public.lotes
  add constraint lotes_pedido_id_fkey foreign key (pedido_id) references public.pedidos;

-- BR-020: solo el Administrador clasifica. Aplica a quien entra con sesión (navegador); FastAPI
-- y el seed se conectan como postgres, sin auth.uid().
create or replace function public.validar_clasificacion_cliente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or public.es_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' and new.tipo <> 'MINORISTA' then
    raise exception 'Solo el Administrador clasifica a un cliente como mayorista.'
      using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.tipo is distinct from old.tipo then
    raise exception 'Solo el Administrador cambia la clasificación de un cliente.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.validar_clasificacion_cliente() from public, anon, authenticated;

create trigger clientes_clasificacion before insert or update on public.clientes
  for each row execute function public.validar_clasificacion_cliente();

-- RLS
alter table public.clientes enable row level security;
alter table public.pedidos enable row level security;
alter table public.pedido_items enable row level security;
alter table public.comandas enable row level security;
alter table public.comanda_historial enable row level security;
alter table public.pagos enable row level security;
alter table public.ventas enable row level security;
alter table public.venta_items enable row level security;
alter table public.devoluciones enable row level security;
alter table public.devolucion_items enable row level security;

-- Q-13: el Trabajador también registra clientes; la clasificación la protege el trigger.
create policy "clientes: ver si está activo"
  on public.clientes for select to authenticated using ((select public.es_activo()));
create policy "clientes: crear si está activo"
  on public.clientes for insert to authenticated with check ((select public.es_activo()));
create policy "clientes: editar si está activo"
  on public.clientes for update to authenticated
  using ((select public.es_activo())) with check ((select public.es_activo()));

-- Pedidos, comandas, pagos y devoluciones cambian stock o dinero: solo los escribe FastAPI.
create policy "pedidos: ver si está activo"
  on public.pedidos for select to authenticated using ((select public.es_activo()));
create policy "pedido_items: ver si está activo"
  on public.pedido_items for select to authenticated using ((select public.es_activo()));
create policy "comandas: ver si está activo"
  on public.comandas for select to authenticated using ((select public.es_activo()));
create policy "comanda_historial: ver si está activo"
  on public.comanda_historial for select to authenticated using ((select public.es_activo()));
create policy "pagos: ver si está activo"
  on public.pagos for select to authenticated using ((select public.es_activo()));
create policy "devoluciones: ver si está activo"
  on public.devoluciones for select to authenticated using ((select public.es_activo()));
create policy "devolucion_items: ver si está activo"
  on public.devolucion_items for select to authenticated using ((select public.es_activo()));

-- Ventas: solo el Administrador (reportes, fase 7).
create policy "ventas: ver si es admin"
  on public.ventas for select to authenticated using ((select public.es_admin()));
create policy "venta_items: ver si es admin"
  on public.venta_items for select to authenticated using ((select public.es_admin()));

-- Privilegios. Supabase concede todo por defecto a anon y authenticated: se parte de cero.
revoke all on public.clientes, public.pedidos, public.pedido_items, public.comandas,
  public.comanda_historial, public.pagos, public.ventas, public.venta_items,
  public.devoluciones, public.devolucion_items
  from anon, authenticated;
revoke all on sequence public.pedidos_seq, public.comprobantes_seq from anon, authenticated;

grant select on public.clientes, public.pedidos, public.pedido_items, public.comandas,
  public.comanda_historial, public.pagos, public.ventas, public.venta_items,
  public.devoluciones, public.devolucion_items
  to authenticated;
-- Los clientes no se borran (tienen pedidos); se desactivan con `activo`.
grant insert (nombre, telefono, tipo, direccion, activo),
  update (nombre, telefono, tipo, direccion, activo)
  on public.clientes to authenticated;

-- Realtime: el tablero de comandas se actualiza solo (criterio 3).
alter publication supabase_realtime add table public.comandas, public.pedidos;
