import { InventarioPage } from '@/features/inventario/pages/InventarioPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.inventario

export const inventarioRoutes: RutaProtegida[] = [{ path, element: <InventarioPage />, roles }]
