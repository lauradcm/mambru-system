import { ComprobantePage } from '@/features/pedidos/pages/ComprobantePage'
import { EntregaPage } from '@/features/pedidos/pages/EntregaPage'
import { PedidoDetallePage } from '@/features/pedidos/pages/PedidoDetallePage'
import { PedidoFormPage } from '@/features/pedidos/pages/PedidoFormPage'
import { PedidosPage } from '@/features/pedidos/pages/PedidosPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.pedidos

export const pedidosRoutes: RutaProtegida[] = [
  { path, element: <PedidosPage />, roles },
  { path: `${path}/nuevo`, element: <PedidoFormPage />, roles },
  { path: `${path}/:id`, element: <PedidoDetallePage />, roles },
  { path: `${path}/:id/editar`, element: <PedidoFormPage />, roles },
  { path: `${path}/:id/entrega`, element: <EntregaPage />, roles },
  { path: `${path}/:id/comprobantes/:pagoId`, element: <ComprobantePage />, roles },
]
