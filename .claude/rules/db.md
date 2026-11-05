---
paths:
  - "supabase/**"
---
# Base de datos
- Sigue la skill `supabase-db`. Primero `docs/03-data-model.md`, luego la migración.
- Toda tabla con RLS activado y políticas en la misma migración.
- No editar migraciones ya fusionadas en `main`.
- `npm run db:reset` debe funcionar desde cero; luego `npm run db:types`.
