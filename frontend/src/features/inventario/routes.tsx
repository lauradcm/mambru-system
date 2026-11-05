import { HistorialPage } from '@/features/inventario/pages/HistorialPage'
import { InventarioPage } from '@/features/inventario/pages/InventarioPage'
import { ProductoDetallePage } from '@/features/inventario/pages/ProductoDetallePage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.inventario

export const inventarioRoutes: RutaProtegida[] = [
  { path, element: <InventarioPage />, roles },
  { path: `${path}/movimientos`, element: <HistorialPage />, roles },
  { path: `${path}/productos/:id`, element: <ProductoDetallePage />, roles },
]
