import { CotizacionesPage } from '@/features/compras/pages/CotizacionesPage'
import { ProveedoresPage } from '@/features/compras/pages/ProveedoresPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.compras

export const comprasRoutes: RutaProtegida[] = [
  { path: `${path}/proveedores`, element: <ProveedoresPage />, roles },
  { path: `${path}/cotizaciones`, element: <CotizacionesPage />, roles },
]
