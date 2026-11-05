import { ESTADO_COMPRA } from '@/features/compras/lib/estado'
import type { EstadoCompra } from '@/features/compras/types/compras.types'
import { Badge } from '@/shared/ui'

export function EstadoCompraBadge({ estado }: { estado: EstadoCompra }) {
  const { etiqueta, tono } = ESTADO_COMPRA[estado]
  return <Badge tone={tono}>{etiqueta}</Badge>
}
