import { useQuery } from '@tanstack/react-query'
import { obtenerIndicadores } from '@/features/dashboard/services/dashboard.service'
import { qk } from '@/shared/lib/query-keys'

export function useIndicadores() {
  return useQuery({ queryKey: qk.dashboard.indicadores(), queryFn: obtenerIndicadores })
}
