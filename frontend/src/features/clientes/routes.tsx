import { ClientesPage } from '@/features/clientes/pages/ClientesPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.clientes

export const clientesRoutes: RutaProtegida[] = [{ path, element: <ClientesPage />, roles }]
