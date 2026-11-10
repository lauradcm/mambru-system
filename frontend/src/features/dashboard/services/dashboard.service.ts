import type { Dashboard } from '@/features/dashboard/types/dashboard.types'
import { api } from '@/shared/lib/api'

/** CUS-19: el backend arma el dashboard según el rol del token. */
export function obtenerDashboard(): Promise<Dashboard> {
  return api.get('/dashboard')
}
