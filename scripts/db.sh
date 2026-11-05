#!/usr/bin/env bash
# Supabase CLI contra el proyecto en la nube usando DATABASE_URL de backend/.env (open-questions R-04).
# No necesita `supabase link` ni access token. Nunca ejecuta `db reset`: borraría la base remota.
set -euo pipefail
cd "$(dirname "$0")/.."

DATABASE_URL="$(grep -E '^DATABASE_URL=' backend/.env 2>/dev/null | cut -d= -f2- || true)"
if [[ -z "${DATABASE_URL}" ]]; then
  echo "Falta DATABASE_URL en backend/.env (ver backend/.env.example)." >&2
  exit 1
fi

case "${1:-}" in
  push)
    shift
    npx supabase db push --db-url "${DATABASE_URL}" --include-seed "$@"
    ;;
  types)
    # gen types --db-url levanta un contenedor de postgres-meta: requiere Docker.
    npx supabase gen types typescript --db-url "${DATABASE_URL}" --schema public \
      > frontend/src/shared/types/database.ts
    echo "Tipos generados en frontend/src/shared/types/database.ts"
    ;;
  *)
    echo "Uso: scripts/db.sh push [--dry-run] | types" >&2
    exit 1
    ;;
esac
