import { ESTADO_LOTE } from '@/features/produccion/lib/etiquetas'
import type { EstadoLote } from '@/features/produccion/types/produccion.types'
import { Badge } from '@/shared/ui'

export function EstadoLoteBadge({ estado }: { estado: EstadoLote }) {
  const { etiqueta, tono } = ESTADO_LOTE[estado]
  return <Badge tone={tono}>{etiqueta}</Badge>
}
