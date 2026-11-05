import { LotePage } from '@/features/produccion/pages/LotePage'
import { NuevoLotePage } from '@/features/produccion/pages/NuevoLotePage'
import { ProduccionPage } from '@/features/produccion/pages/ProduccionPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

const { path, roles } = SECCIONES.produccion

export const produccionRoutes: RutaProtegida[] = [
  { path, element: <ProduccionPage />, roles },
  { path: `${path}/nuevo`, element: <NuevoLotePage />, roles },
  { path: `${path}/lotes/:id`, element: <LotePage />, roles },
]
