# supabase/
Configuración de Supabase CLI (`config.toml`), migraciones en `migrations/` (una por fase: `0001_base.sql`, `0002_…`) y datos de prueba en `seed.sql`. Ver `docs/03-data-model.md` y la skill `supabase-db`.

Se trabaja contra un **proyecto en la nube**, no con Supabase local (open-questions R-04):
```bash
npm run db:push                           # migraciones pendientes + seed.sql (-- --dry-run para revisar)
npm run db:types                          # regenera frontend/src/shared/types/database.ts (Docker)
```
Los dos usan `DATABASE_URL` de `backend/.env` a través de `scripts/db.sh` (sin `supabase link`). No uses `supabase db reset`: borra la base remota.
