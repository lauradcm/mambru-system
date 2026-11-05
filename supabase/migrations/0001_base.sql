-- 0001 · Base (fase 0)
-- Extensiones, tipos y funciones reutilizables. Sin tablas de negocio.
-- Especificación: docs/03-data-model.md

-- gen_random_uuid() es nativo desde Postgres 13; pgcrypto aporta digest/hmac para fases siguientes.
create extension if not exists pgcrypto with schema extensions;

-- BR-001: solo existen dos roles.
create type public.rol_usuario as enum ('ADMINISTRADOR', 'TRABAJADOR');

-- Trigger reutilizable: `before update ... execute function public.set_actualizado_en()`
-- en las tablas que tengan la columna actualizado_en.
create or replace function public.set_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := pg_catalog.now();
  return new;
end;
$$;

-- Prueba de humo (tarea 0.8): el frontend la llama con supabase.rpc('version_db').
-- Se expone a anon porque en la fase 0 no hay login (open-questions Q-18).
create or replace function public.version_db()
returns text
language sql
stable
set search_path = ''
as $$
  select pg_catalog.version();
$$;

revoke all on function public.version_db() from public;
grant execute on function public.version_db() to anon, authenticated;
