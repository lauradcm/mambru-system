import { InicioPage } from '@/features/sistema/pages/InicioPage'
import type { RutaProtegida } from '@/shared/types/rutas'

export const sistemaRoutes: RutaProtegida[] = [{ path: '/', element: <InicioPage /> }]
