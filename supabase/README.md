# supabase/
Configuración de Supabase CLI (`config.toml`), migraciones en `migrations/` (una por fase: `0001_base.sql`, `0002_…`) y datos de prueba en `seed.sql`. Ver `docs/03-data-model.md` y la skill `supabase-db`.

Se trabaja contra un **proyecto en la nube**, no con Supabase local (open-questions R-04):
```bash
npm run db:login                          # una vez: token de la cuenta de Supabase
npm run db:link -- --project-ref <ref>    # una vez: pide la contraseña de la base
npm run db:push                           # aplica migraciones pendientes (usa --dry-run para revisar)
npm run db:types                          # regenera frontend/src/shared/types/database.ts
```
No uses `supabase db reset --linked`: borra la base remota.
