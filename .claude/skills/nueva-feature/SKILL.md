---
name: nueva-feature
description: Usar al crear un módulo o funcionalidad nueva de punta a punta (migración, endpoint, service, hook, pantalla) o al decidir dónde va una lógica.
---

# Nueva feature, de punta a punta

## 1. Decide dónde va la lógica
- ¿Cambia stock, toca varias tablas o habla con un sistema externo? → FastAPI.
- ¿Es leer, o editar un registro aislado sin reglas cruzadas? → Supabase directo con RLS.
- Si no encaja claro, pregunta antes de escribir código (`CLAUDE.md`, regla 2).

## 2. Base de datos (si aplica)
Sigue la skill `supabase-db`. Actualiza primero `docs/03-data-model.md`, luego la migración. `npm run db:reset && npm run db:types`.

## 3. Backend (`backend/app/features/<dominio>/`)
- `schemas.py`: `XIn` y `XOut` con Pydantic; nunca expongas columnas que el rol no debe ver.
- `repository.py`: funciones `async` con SQL parametrizado (`%(nombre)s`), reciben la conexión, devuelven dicts o modelos. Sin reglas.
- `service.py`: reglas BR-xxx con su número en el docstring de una línea; abre `async with transaction()`; usa services públicos de otras features; lanza errores de `core/errors.py`.
- `router.py`: una función por endpoint, `Depends(require_role(...))`, sin lógica. Registra el router en `main.py`.
- Actualiza `docs/04-api-contracts.md`.
- Tests en `backend/tests/features/<dominio>/`: caso feliz y caso que viola cada BR.

## 4. Frontend (`frontend/src/features/<dominio>/`)
- `types/`: tipos del dominio derivados de `shared/types/database.ts` y esquemas Zod de formularios.
- `services/<dominio>.service.ts`: funciones que usan `supabase` o `api`. Traducen errores al español.
- `hooks/`: `useQuery`/`useMutation` con claves de `shared/lib/query-keys.ts`; las mutaciones invalidan lo afectado y muestran toast.
- `components/` pequeños y sin datos propios; `pages/` los componen.
- `routes.tsx`: rutas con `roles`; agrega la entrada en `shared/config/navigation.ts`.
- `index.ts`: exporta solo `routes` y lo que otras features necesiten.

## 5. Cierre
`npm run check` en verde, checklist de la fase marcado, commit convencional.
