# ERP MIKLAM — Mambrú

Sistema web para la gestión de pedidos, compras, inventario, producción y ventas de MIKLAM Distribuciones. Producto de la tesis *Desarrollo de un sistema web para optimizar la gestión operativa en la empresa MIKLAM* (Universidad Ricardo Palma, 2026-II).

## Requisitos
- GitHub Codespaces (recomendado) o, en local, Node 24 LTS, Python 3.14 y [uv](https://docs.astral.sh/uv/).
- Un proyecto de Supabase en la nube (también para desarrollo; no se usa Supabase local).

## Levantar el proyecto
```bash
npm install && npm --prefix frontend install && (cd backend && uv sync)
cp frontend/.env.example frontend/.env   # URL y clave PUBLICABLE del proyecto
cp backend/.env.example backend/.env     # DATABASE_URL (Session pooler), URL y clave SECRETA
npm run db:push                          # aplica supabase/migrations/ y seed.sql (usa DATABASE_URL)
npm run db:types                         # tipos del esquema para el frontend
npm run dev                              # http://localhost:5173 (web) · http://localhost:8000/docs (API)
```
Sin las variables de Supabase la app arranca igual: la API responde `/api/v1/health` y la portada avisa "Supabase no configurado".

Usuarios de prueba (solo desarrollo), contraseña `Mambru2026!`: `admin@mambru.test` (Administrador), `trabajador@mambru.test` (Trabajador) y `pendiente@mambru.test` (Trabajador pendiente de aprobación). Los crea `supabase/seed.sql`.

## Scripts
| Script | Qué hace |
| --- | --- |
| `npm run dev` | Frontend y backend en paralelo |
| `npm run check` | Lint, tipos y tests de todo el repo |
| `npm run db:push` | Aplica migraciones pendientes y luego `seed.sql` al proyecto de `DATABASE_URL` (`-- --dry-run` para revisar) |
| `npm run db:seed` | Vuelve a aplicar `supabase/seed.sql` (idempotente; `db:push` ya lo ejecuta) |
| `npm run db:types` | Genera los tipos TypeScript del esquema (requiere Docker) |
| `npm run db:new -- <nombre>` | Crea una migración vacía |

Ambos leen `DATABASE_URL` de `backend/.env` (`scripts/db.sh`); no hace falta `supabase link`. No se usa `supabase db reset`: borraría la base remota.

## Documentación
Todo el diseño del sistema está en `docs/`. Empieza por `docs/00-vision.md`. El avance se sigue en `docs/phases/`. Las instrucciones para Claude Code están en `CLAUDE.md` y los prompts de cada fase en `PROMPTS.md`.
