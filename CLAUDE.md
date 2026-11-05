# CLAUDE.md — ERP MIKLAM (Mambrú)

ERP web interno para MIKLAM Distribuciones, microempresa peruana que ensambla y vende productos de papel. Es el producto de una tesis (URP, 2026-II): cada decisión debe poder rastrearse a un requisito (RF-xx, RNF-xx) o regla de negocio (BR-xxx).

## Stack
| Capa | Tecnología |
| --- | --- |
| Frontend | React 19 + TypeScript 6 + Vite 8, Tailwind CSS 4, React Router 7, TanStack Query 5, Zustand 5, React Hook Form + Zod 4, Motion 12, Recharts 3, lucide-react |
| Backend | Python 3.14 + FastAPI, Pydantic 2, psycopg 3 (async, pool), PyJWT (JWKS de Supabase), uv |
| Plataforma | Supabase en la nube (también en desarrollo; sin Supabase local): Postgres, Auth (correo y contraseña), Storage, Realtime. Esquema con migraciones de Supabase CLI (`db push`) |
| Calidad | Biome 2 (frontend), Ruff (backend), Vitest 4 + Testing Library, pytest, Playwright (fase 8) |
| Entorno | GitHub Codespaces (Node 24 LTS, Python 3.14) |

## Comandos
```bash
npm run db:link -- --project-ref <ref>   # enlaza el proyecto Supabase en la nube (una vez)
npm run db:push         # aplica las migraciones pendientes al proyecto enlazado
npm run db:types        # regenera frontend/src/shared/types/database.ts desde el proyecto enlazado
npm run dev             # frontend (5173) + backend (8000) a la vez
npm run check           # lint + typecheck + tests de front y back
```
Por separado: `cd frontend && npm run dev|test|lint` · `cd backend && uv run fastapi dev app/main.py`, `uv run pytest`, `uv run ruff check --fix`.

## Estructura
```
frontend/src/
  app/                  # router, providers, query client
  shared/               # ui/, layout/, lib/, hooks/, config/, styles/, types/
  features/<dominio>/   # components/ hooks/ store/ services/ types/ + routes.tsx + index.ts
backend/app/
  core/                 # config, db, security, deps, errors
  features/<dominio>/   # router.py schemas.py service.py repository.py
supabase/               # config.toml, migrations/, seed.sql
docs/                   # fuente de verdad del diseño y del negocio
```

## Qué leer según la tarea
| Tarea | Lee |
| --- | --- |
| Cualquier tarea | Esta página + la fase actual en `docs/phases/` |
| Regla de negocio | `docs/01-business-rules.md` |
| Dónde va una lógica (Supabase o FastAPI) | `docs/02-architecture.md` |
| Tablas, RLS, migraciones | `docs/03-data-model.md` + skill `supabase-db` |
| Endpoints, errores | `docs/04-api-contracts.md` |
| UI, colores, componentes, animación | `docs/05-design-system.md` + skills `mambru-design` y `motion` |
| Crear un módulo nuevo | `docs/06-folder-structure.md` + skill `nueva-feature` |
| Nombres, commits, errores | `docs/07-conventions.md` |

## Reglas que no se negocian
1. **Fases en orden.** No empieces una fase sin que la anterior cumpla todos sus criterios de aceptación. Al terminar una fase, marca su checklist y dime qué criterios verificaste y cómo.
2. **Cambios de arquitectura: pregunta antes.** Nueva librería, nueva tabla fuera del modelo, mover lógica entre Supabase y FastAPI, cambiar la estructura de carpetas o un contrato de API → explícame el motivo y espera confirmación.
3. **Una regla, un lugar.** Lo que cambia stock o toca varias tablas va en FastAPI (`service.py`). Lo que es lectura o CRUD simple va directo a Supabase con RLS. Nunca la misma regla en los dos lados.
4. **Capas.** Componente → hook (TanStack Query) → service → Supabase/API. Un componente nunca llama a Supabase ni a `fetch`. En el backend: router → service → repository; solo el repository escribe SQL.
5. **Modular y pequeño.** Una feature no importa archivos internos de otra; solo su `index.ts`. Si algo se repite dos veces, va a `shared/`. Archivos de más de ~150 líneas se parten.
6. **Diseño por tokens.** Ningún color, radio o sombra escrito a mano: siempre clases de Tailwind generadas desde `shared/styles/tokens.css`.
7. **Sin secretos en el código.** Todo por `.env`; actualiza los `.env.example` al agregar una variable.
8. **Dudas.** Si un documento falta o se contradice, anótalo en `docs/open-questions.md` como `ASUNCIÓN` y sigue con lo más razonable.
9. **Comentarios** solo para explicar el *por qué*. Código y textos de UI en español; nombres técnicos estándar en inglés (router, service, hook, store).
10. **Tests mínimos por fase** (ver cada fase). `npm run check` debe pasar antes de cada commit.
