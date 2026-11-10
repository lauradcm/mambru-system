import { useQuery } from '@tanstack/react-query'
import { obtenerDashboard } from '@/features/dashboard/services/dashboard.service'
import { qk } from '@/shared/lib/query-keys'

export function useDashboard() {
  return useQuery({
    queryKey: qk.dashboard.resumen(),
    queryFn: obtenerDashboard,
    // El tablero queda abierto todo el día: se refresca cada minuto mientras se mira.
    refetchInterval: 60_000,
  })
}
