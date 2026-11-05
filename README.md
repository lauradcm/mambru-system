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
npm run db:login                         # una vez
npm run db:link -- --project-ref <ref>   # una vez
npm run db:push                          # aplica supabase/migrations/
npm run db:types                         # tipos del esquema para el frontend
npm run dev                              # http://localhost:5173 (web) · http://localhost:8000/docs (API)
```
Sin las variables de Supabase la app arranca igual: la API responde `/api/v1/health` y la portada avisa "Supabase no configurado".

Usuario Administrador de prueba: lo crea `supabase/seed.sql` (ver `docs/phases/phase-1-auth.md`).

## Scripts
| Script | Qué hace |
| --- | --- |
| `npm run dev` | Frontend y backend en paralelo |
| `npm run check` | Lint, tipos y tests de todo el repo |
| `npm run db:login` / `db:link` | Inicia sesión en Supabase CLI / enlaza el proyecto en la nube |
| `npm run db:push` | Aplica las migraciones pendientes al proyecto enlazado (`-- --dry-run` para revisar) |
| `npm run db:types` | Genera los tipos TypeScript del esquema desde el proyecto enlazado |
| `npm run db:new -- <nombre>` | Crea una migración vacía |

No se usa `supabase db reset --linked`: borra la base remota.

## Documentación
Todo el diseño del sistema está en `docs/`. Empieza por `docs/00-vision.md`. El avance se sigue en `docs/phases/`. Las instrucciones para Claude Code están en `CLAUDE.md` y los prompts de cada fase en `PROMPTS.md`.
