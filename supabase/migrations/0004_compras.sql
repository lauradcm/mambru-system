-- 0004 · Compras (fase 3)
-- BR-004 (el Trabajador no ve precios de compra ni cotizaciones), BR-006 (precio unitario
-- generado), BR-007/BR-008 (estado y recepción: los escribe FastAPI), BR-029 (auditoría la pone
-- el servidor). Especificación: docs/03-data-model.md

create type public.estado_compra as enum ('PENDIENTE', 'PARCIAL', 'RECIBIDA');

create table public.proveedores (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null check (length(trim(razon_social)) > 0),
  ruc char(11) unique check (ruc ~ '^[0-9]{11}$'),
  contacto_nombre text,
  telefono text,
  correo text,
  activo boolean not null default true
);

create table public.proveedor_materiales (
  proveedor_id uuid references public.proveedores on delete cascade,
  material_id uuid references public.materiales on delete cascade,
  primary key (proveedor_id, material_id)
);
create index on public.proveedor_materiales (material_id);

create table public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  proveedor_id uuid not null references public.proveedores,
  material_id uuid not null references public.materiales,
  fecha date not null default current_date,
  precio_millar numeric(12,2) not null check (precio_millar > 0),
  -- BR-006: lo calcula la base; nadie puede escribirlo.
  precio_unitario numeric(12,4) generated always as (precio_millar / 1000) stored,
  evidencia_path text check (evidencia_path ~ '^cotizaciones/'),
  creado_por uuid not null default auth.uid() references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.cotizaciones (material_id, fecha desc);
create index on public.cotizaciones (proveedor_id, fecha desc);

create sequence public.compras_seq;
create table public.compras (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique
    default 'COMP-' || lpad(nextval('public.compras_seq')::text, 6, '0'),
  proveedor_id uuid not null references public.proveedores,
  fecha date not null default current_date,
  estado public.estado_compra not null default 'PENDIENTE',
  total numeric(12,2) not null check (total >= 0),
  evidencia_path text check (evidencia_path ~ '^compras/'),
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.compras (estado, fecha desc);
create index on public.compras (proveedor_id);

create table public.compra_items (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references public.compras on delete cascade,
  material_id uuid not null references public.materiales,
  cantidad numeric(12,3) not null check (cantidad > 0),
  cantidad_recibida numeric(12,3) not null default 0 check (cantidad_recibida >= 0),
  precio_unitario numeric(12,4) not null check (precio_unitario >= 0),
  -- La recepción identifica el ítem por material.
  unique (compra_id, material_id)
);
create index on public.compra_items (material_id);

create table public.recepciones (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references public.compras,
  -- Recepción mayor a lo pendiente, confirmada por el usuario.
  observacion text,
  creado_por uuid not null references public.perfiles,
  creado_en timestamptz not null default now()
);
create index on public.recepciones (compra_id, creado_en desc);

create table public.recepcion_items (
  recepcion_id uuid references public.recepciones on delete cascade,
  material_id uuid references public.materiales,
  cantidad numeric(12,3) not null check (cantidad > 0),
  primary key (recepcion_id, material_id)
);
create index on public.recepcion_items (material_id);

-- RLS
alter table public.proveedores enable row level security;
alter table public.proveedor_materiales enable row level security;
alter table public.cotizaciones enable row level security;
alter table public.compras enable row level security;
alter table public.compra_items enable row level security;
alter table public.recepciones enable row level security;
alter table public.recepcion_items enable row level security;

create policy "proveedores: ver si es admin"
  on public.proveedores for select to authenticated using ((select public.es_admin()));
create policy "proveedores: crear si es admin"
  on public.proveedores for insert to authenticated with check ((select public.es_admin()));
create policy "proveedores: editar si es admin"
  on public.proveedores for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

create policy "proveedor_materiales: ver si está activo"
  on public.proveedor_materiales for select to authenticated
  using ((select public.es_activo()));
create policy "proveedor_materiales: agregar si es admin"
  on public.proveedor_materiales for insert to authenticated
  with check ((select public.es_admin()));
create policy "proveedor_materiales: quitar si es admin"
  on public.proveedor_materiales for delete to authenticated
  using ((select public.es_admin()));

-- BR-004: las cotizaciones son precios de compra.
create policy "cotizaciones: ver si es admin"
  on public.cotizaciones for select to authenticated using ((select public.es_admin()));
create policy "cotizaciones: crear si es admin"
  on public.cotizaciones for insert to authenticated with check ((select public.es_admin()));
create policy "cotizaciones: editar si es admin"
  on public.cotizaciones for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "cotizaciones: borrar si es admin"
  on public.cotizaciones for delete to authenticated using ((select public.es_admin()));

-- BR-004: compras e ítems solo los lee el Administrador; los escribe FastAPI.
create policy "compras: ver si es admin"
  on public.compras for select to authenticated using ((select public.es_admin()));
create policy "compra_items: ver si es admin"
  on public.compra_items for select to authenticated using ((select public.es_admin()));

-- Las recepciones no tienen precios; las escribe FastAPI (BR-007, BR-008).
create policy "recepciones: ver si está activo"
  on public.recepciones for select to authenticated using ((select public.es_activo()));
create policy "recepcion_items: ver si está activo"
  on public.recepcion_items for select to authenticated using ((select public.es_activo()));

-- Privilegios. Supabase concede todo por defecto a anon y authenticated: se parte de cero.
revoke all on public.proveedores, public.proveedor_materiales, public.cotizaciones,
  public.compras, public.compra_items, public.recepciones, public.recepcion_items
  from anon, authenticated;
revoke all on sequence public.compras_seq from anon, authenticated;

grant select on public.proveedores, public.proveedor_materiales, public.cotizaciones,
  public.compras, public.compra_items, public.recepciones, public.recepcion_items
  to authenticated;

-- Los proveedores no se borran (tienen compras); se desactivan con `activo`.
grant insert (razon_social, ruc, contacto_nombre, telefono, correo, activo),
  update (razon_social, ruc, contacto_nombre, telefono, correo, activo)
  on public.proveedores to authenticated;
grant insert, delete on public.proveedor_materiales to authenticated;
-- BR-029: creado_por y creado_en los completa la base; precio_unitario es generado (BR-006).
grant insert (proveedor_id, material_id, fecha, precio_millar, evidencia_path),
  update (proveedor_id, material_id, fecha, precio_millar, evidencia_path), delete
  on public.cotizaciones to authenticated;

-- Storage: evidencias de cotizaciones y compras (BR-004). Privado: se leen con URL firmada.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'evidencias', 'evidencias', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "evidencias: ver si es admin"
  on storage.objects for select to authenticated
  using (bucket_id = 'evidencias' and (select public.es_admin()));
create policy "evidencias: subir si es admin"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'evidencias'
    and (storage.foldername(name))[1] in ('cotizaciones', 'compras')
    and (select public.es_admin())
  );
-- Reemplazar la evidencia de una cotización (upsert).
create policy "evidencias: reemplazar si es admin"
  on storage.objects for update to authenticated
  using (bucket_id = 'evidencias' and (select public.es_admin()))
  with check (
    bucket_id = 'evidencias'
    and (storage.foldername(name))[1] in ('cotizaciones', 'compras')
    and (select public.es_admin())
  );
