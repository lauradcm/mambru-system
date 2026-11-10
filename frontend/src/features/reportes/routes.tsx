import { ReportesPage } from '@/features/reportes/pages/ReportesPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

export const reportesRoutes: RutaProtegida[] = [
  { path: SECCIONES.reportes.path, element: <ReportesPage />, roles: SECCIONES.reportes.roles },
]
