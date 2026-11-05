-- Datos de prueba (idempotentes). SOLO DESARROLLO: contraseñas conocidas.
-- Se aplica con `npm run db:push` (supabase db push --include-seed).

-- Q-03: en desarrollo los registros nuevos quedan activos.
update public.app_config set registro_auto_activo = true where id = 1;

-- Usuarios de prueba (contraseña: Mambru2026!). El trigger on_auth_user_created crea su perfil.
-- Las columnas de token van en '' porque Supabase Auth falla al leer NULL en ellas.
with usuarios (id, correo, nombre) as (
  values
    ('a0000000-0000-4000-8000-000000000001'::uuid, 'admin@mambru.test', 'Laura Carranza'),
    ('a0000000-0000-4000-8000-000000000002'::uuid, 'trabajador@mambru.test', 'Carlos Quispe'),
    ('a0000000-0000-4000-8000-000000000003'::uuid, 'pendiente@mambru.test', 'Rosa Huamán')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.correo,
  extensions.crypt('Mambru2026!', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('nombre', u.nombre),
  now(), now(), '', '', '', '', '', '', '', ''
from usuarios u
on conflict (id) do nothing;

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id::text, u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.id in (
  'a0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000002',
  'a0000000-0000-4000-8000-000000000003'
)
on conflict (provider_id, provider) do nothing;

-- Rol y estado de cada usuario de prueba (el trigger siempre crea TRABAJADOR).
update public.perfiles p
set rol = v.rol::public.rol_usuario, activo = v.activo
from (
  values
    ('a0000000-0000-4000-8000-000000000001'::uuid, 'ADMINISTRADOR', true),
    ('a0000000-0000-4000-8000-000000000002'::uuid, 'TRABAJADOR', true),
    ('a0000000-0000-4000-8000-000000000003'::uuid, 'TRABAJADOR', false)
) as v (id, rol, activo)
where p.id = v.id;
