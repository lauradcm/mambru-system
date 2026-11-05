---
name: supabase-db
description: Usar al crear o cambiar tablas, vistas, funciones, RLS, privilegios, Storage o Realtime en Supabase.
---

# Base de datos en Supabase

- Fuente de verdad: `docs/03-data-model.md`. Actualízalo antes de escribir la migración.
- Una migración por fase o cambio: `npm run db:new -- <descripcion>`. Nunca edites una migración ya aplicada en `main`; crea otra.
- Cada tabla nueva: `alter table … enable row level security;` y sus políticas en la misma migración, usando `public.es_activo()` y `public.es_admin()`. Una política por operación, con nombre descriptivo en español.
- Columnas que solo cambia el servidor (stock, estados, totales): revoca `insert`/`update` de esas columnas al rol `authenticated` con privilegios por columna.
- Funciones `security definer`: `set search_path = ''` y nombres totalmente calificados.
- Vistas expuestas al cliente: `with (security_invoker = true)`.
- Restricciones `check` para invariantes (stock ≥ 0, reservado ≤ actual); la lógica de negocio va en FastAPI, no en triggers, salvo BR-002 y BR-020 documentadas.
- Después de migrar: `npm run db:reset` (debe pasar desde cero), `npm run db:types`, y revisar el Security Advisor de Studio.
- Datos de ejemplo en `supabase/seed.sql`, idempotentes y en español.
- FastAPI se conecta por `DATABASE_URL` como `postgres` (sin RLS): por eso cada endpoint aplica `require_role`.
