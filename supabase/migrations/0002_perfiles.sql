-- 0002 · Perfiles y configuración (fase 1)
-- BR-001 (dos roles), BR-002 (registro como TRABAJADOR), BR-003 (RLS exige perfil activo),
-- BR-004/BR-005 (permisos por rol). Especificación: docs/03-data-model.md

create table public.perfiles (
  id uuid primary key references auth.users on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  correo text not null,
  rol public.rol_usuario not null default 'TRABAJADOR',
  activo boolean not null default false,
  creado_en timestamptz not null default now()
);

create table public.app_config (
  id smallint primary key default 1 check (id = 1),
  registro_auto_activo boolean not null default false
);
insert into public.app_config (id, registro_auto_activo) values (1, false);

-- Funciones de apoyo para RLS. security definer para leer perfiles sin recursión de políticas.
create or replace function public.es_activo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles p where p.id = auth.uid() and p.activo
  );
$$;

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles p
    where p.id = auth.uid() and p.activo and p.rol = 'ADMINISTRADOR'
  );
$$;

revoke all on function public.es_activo(), public.es_admin() from public, anon;
grant execute on function public.es_activo(), public.es_admin() to authenticated;

-- BR-002: todo registro crea un perfil TRABAJADOR; el rol nunca lo elige quien se registra.
create or replace function public.crear_perfil_de_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, correo, rol, activo)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    'TRABAJADOR',
    coalesce((select c.registro_auto_activo from public.app_config c where c.id = 1), false)
  );
  return new;
end;
$$;

revoke all on function public.crear_perfil_de_usuario() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.crear_perfil_de_usuario();

-- RLS y privilegios
alter table public.perfiles enable row level security;
alter table public.app_config enable row level security;

create policy "perfiles: ver el propio o todos si es admin"
  on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select public.es_admin()));

create policy "perfiles: editar solo el propio"
  on public.perfiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "app_config: ver si es admin"
  on public.app_config for select to authenticated
  using ((select public.es_admin()));

-- Privilegios por columna: el navegador solo puede cambiar su propio nombre.
-- Rol y estado se cambian por la API (BR-005).
revoke all on public.perfiles, public.app_config from anon, authenticated;
grant select on public.perfiles, public.app_config to authenticated;
grant update (nombre) on public.perfiles to authenticated;

-- La prueba de humo de la fase 0 ya no se usa sin sesión (open-questions Q-18).
revoke execute on function public.version_db() from anon;
