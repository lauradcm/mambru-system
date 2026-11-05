import { TableroPage } from '@/features/comandas/pages/TableroPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.comandas

export const comandasRoutes: RutaProtegida[] = [{ path, element: <TableroPage />, roles }]
