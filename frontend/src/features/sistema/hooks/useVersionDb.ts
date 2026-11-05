import { useQuery } from '@tanstack/react-query'
import { obtenerVersionDb, supabaseDisponible } from '@/features/sistema/services/sistema.service'
import { qk } from '@/shared/lib/query-keys'

export function useVersionDb() {
  const query = useQuery({
    queryKey: qk.sistema.versionDb(),
    queryFn: obtenerVersionDb,
    enabled: supabaseDisponible,
  })
  return { ...query, configurado: supabaseDisponible }
}
