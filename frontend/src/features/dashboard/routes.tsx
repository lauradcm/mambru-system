import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

export const dashboardRoutes: RutaProtegida[] = [
  { path: SECCIONES.inicio.path, element: <DashboardPage />, roles: SECCIONES.inicio.roles },
]
