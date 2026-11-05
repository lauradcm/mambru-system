import { useQuery } from '@tanstack/react-query'
import { obtenerHealth } from '@/features/sistema/services/sistema.service'
import { qk } from '@/shared/lib/query-keys'

export function useHealth() {
  return useQuery({ queryKey: qk.sistema.health(), queryFn: obtenerHealth })
}
