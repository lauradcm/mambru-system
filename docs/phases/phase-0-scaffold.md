# Fase 0 · Scaffold

**Objetivo:** un repositorio que arranca con un comando, con frontend, backend y Supabase local conectados, herramientas de calidad y CI, sin funcionalidades de negocio.

**Depende de:** nada. **Bloquea:** todas las demás.

**Alcance:** estructura de carpetas, configuración, tokens de diseño, componentes de `shared/ui` básicos, conexión a Supabase y a la API, migración base, CI.
**Fuera:** login, pantallas de negocio, tablas de negocio.

**Reglas de negocio:** ninguna (BR-001 se prepara: enum `rol_usuario`).

## Archivos que se crean
`frontend/` (proyecto Vite), `frontend/src/{main.tsx, app/, shared/}`, `backend/pyproject.toml`, `backend/app/{main.py, core/}`, `backend/tests/`, `supabase/{config.toml, migrations/0001_base.sql, seed.sql}`, `.github/workflows/ci.yml`, `biome.json`.

## Tareas
- [x] **0.1 Frontend base (1–2 h).** Crea `frontend/` con Vite 8 (plantilla `react-ts`), React 19, TypeScript 6 en modo estricto. Añade Tailwind 4 con `@tailwindcss/vite` e importa el `tokens.css` ya existente en `src/shared/styles/`. Carga la fuente Outfit. Alias `@/` → `src/` con `resolve.tsconfigPaths`. Mueve `src/assets/logo-mambru.png` si hace falta, sin borrarlo.
- [x] **0.2 Dependencias del frontend (1 h).** React Router 7, TanStack Query 5, Zustand 5, React Hook Form + `@hookform/resolvers` + Zod 4, `@supabase/supabase-js` 2, Motion 12, Recharts 3, lucide-react. Dev: Biome 2, Vitest 4, Testing Library, jsdom. Scripts: `dev`, `build`, `test`, `lint` (`biome check`), `typecheck` (`tsc -b`), `check` (lint + typecheck + test).
- [x] **0.3 Capa compartida del frontend (2–3 h).** `shared/lib/supabase.ts` (cliente con URL y clave publicable desde `import.meta.env`, validadas con Zod al iniciar), `shared/lib/api.ts` (fetch a `VITE_API_URL` que agrega el token de la sesión de Supabase y convierte errores en `ApiError`), `shared/lib/query-keys.ts`, `shared/lib/format.ts` (`formatSoles`, `formatFecha`), `shared/lib/cn.ts`. `app/query-client.ts`, `app/providers.tsx`, `app/router.tsx` con una ruta `/` temporal.
- [x] **0.4 Componentes base (2–3 h).** En `shared/ui/`: `Button`, `Input`, `Field`, `Card`, `Badge`, `Spinner`, `EmptyState`, `Skeleton`, `PageHeader`. Variantes por props, solo clases de tokens. Una página temporal `/_ui` que los muestre todos (se borra en la fase 1).
- [x] **0.5 Backend base (2 h).** `backend/` con uv y `pyproject.toml` (Python 3.14): FastAPI, Uvicorn, Pydantic 2, pydantic-settings, psycopg 3 con `psycopg-pool`, PyJWT con extra `crypto`, httpx. Dev: pytest, pytest-asyncio (o anyio), Ruff. `core/config.py` (Settings desde `.env`), `core/db.py` (pool asíncrono abierto en el `lifespan` y helper `transaction()`), `core/errors.py` (excepciones y manejador con el formato de `04-api-contracts.md`), `main.py` con CORS y `GET /api/v1/health`.
- [x] **0.6 Supabase local (1–2 h).** `npx supabase init`. Migración `0001_base.sql`: extensión `pgcrypto`, enum `rol_usuario`, función `set_actualizado_en()` reutilizable. `seed.sql` vacío con comentario. Verifica `npm run db:start`, `npm run db:reset` y `npm run db:types`.
- [x] **0.7 Calidad y CI (1–2 h).** `biome.json` (formato y lint), configuración de Ruff en `pyproject.toml`. `.github/workflows/ci.yml`: en cada push y PR, instala Node 24 y uv, corre `npm --prefix frontend run check` y `uv run ruff check` + `uv run pytest` en `backend/` (los tests que requieren base usan Supabase CLI en el runner o se marcan para la fase 1).
- [x] **0.8 Prueba de humo de punta a punta (1 h).** La página `/` muestra el logo, un `Card` y el resultado de `GET /health` vía TanStack Query, y la versión de Postgres leída con Supabase (vía una función `rpc('version_db')` creada en `0001_base.sql`). Actualiza el README si algún comando cambió.

## Criterios de aceptación
1. En un Codespace nuevo, `npm run db:start && npm run db:reset && npm run dev` levanta todo sin errores.
2. `http://localhost:5173` muestra la prueba de humo con colores de `tokens.css`; `http://localhost:8000/docs` muestra la API.
3. Cambiar `--color-primary` en `tokens.css` cambia el color del `Button` primario.
4. `npm run check` pasa y la CI de GitHub queda en verde.
5. Ningún secreto en el repositorio; existen `frontend/.env.example` y `backend/.env.example` actualizados.

## Cierre (2026-11-05)
Adaptación: el desarrollo usa un proyecto Supabase en la nube (R-04), así que `db:start`/`db:reset` se reemplazaron por `db:link`/`db:push`; `db:types` usa `--linked`.

| Criterio | Verificación | Estado |
| --- | --- | --- |
| 1 | `npm run dev` levanta web (5173) y API (8000) sin errores. `db:push`, `db:types` y `rpc('version_db')` contra la nube quedan pendientes de las credenciales; `0001_base.sql` se probó en un Postgres 17 desechable (aplica sin errores; `anon` ejecuta `version_db`). | Parcial: falta enlazar Supabase |
| 2 | `curl :8000/api/v1/health` → `{"ok":true}`; `curl :8000/docs` → 200; `curl :5173` sirve la app; test `InicioPage.test.tsx` renderiza logo, "En línea" y "Supabase no configurado". | Cumplido (versión de Postgres pendiente) |
| 3 | `--color-primary` cambiado a `#123456` → `vite build` emite `--color-primary:#123456` y `.bg-primary{background-color:var(--color-primary)}` (clase del `Button` primario, comprobada en `Button.test.tsx`); revertido. | Cumplido |
| 4 | `npm run check` en verde (Biome, `tsc -b`, 6 tests de Vitest, Ruff check + format, 2 tests de pytest). CI en verde: run 41948056517 de `fase-0-scaffold` (jobs Frontend y Backend en success). | Cumplido |
| 5 | `git ls-files` solo contiene `.env.example`; `git grep` sin claves `sb_secret_`/`sb_publishable_` ni JWT. | Cumplido |

## Tests mínimos
- `backend/tests/test_health.py`: `/health` responde 200 y el formato de error estándar se aplica a una ruta inexistente.
- `frontend`: test de `formatSoles` y `formatFecha`; test de render de `Button` con variante y estado de carga.
