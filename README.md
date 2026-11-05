# ERP MIKLAM — Mambrú

Sistema web para la gestión de pedidos, compras, inventario, producción y ventas de MIKLAM Distribuciones. Producto de la tesis *Desarrollo de un sistema web para optimizar la gestión operativa en la empresa MIKLAM* (Universidad Ricardo Palma, 2026-II).

## Requisitos
- GitHub Codespaces (recomendado; máquina de 4 núcleos) o, en local, Docker, Node 24 LTS, Python 3.14 y uv.
- Cuenta de Supabase solo para producción. En desarrollo se usa Supabase local.

## Levantar el proyecto
```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
npm run db:start      # copia la URL y las claves que imprime a los .env
npm run db:reset      # migraciones + datos de prueba
npm run dev           # http://localhost:5173 (web) · http://localhost:8000/docs (API)
```
Usuario Administrador de prueba: lo crea `supabase/seed.sql` (ver `docs/phases/phase-1-auth.md`).

## Scripts
| Script | Qué hace |
| --- | --- |
| `npm run dev` | Frontend y backend en paralelo |
| `npm run check` | Lint, tipos y tests de todo el repo |
| `npm run db:start` / `db:stop` | Inicia o detiene Supabase local |
| `npm run db:reset` | Recrea la base con migraciones y seed |
| `npm run db:types` | Genera los tipos TypeScript del esquema |
| `npm run db:new -- <nombre>` | Crea una migración vacía |

## Documentación
Todo el diseño del sistema está en `docs/`. Empieza por `docs/00-vision.md`. El avance se sigue en `docs/phases/`. Las instrucciones para Claude Code están en `CLAUDE.md` y los prompts de cada fase en `PROMPTS.md`.
