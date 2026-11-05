import { ESTADO_PEDIDO, ORIGEN_PEDIDO } from '@/features/pedidos/lib/etiquetas'
import type { EstadoPedido, OrigenPedido } from '@/features/pedidos/types/pedidos.types'
import { Badge } from '@/shared/ui'

export function EstadoPedidoBadge({ estado }: { estado: EstadoPedido }) {
  const { etiqueta, tono } = ESTADO_PEDIDO[estado]
  return <Badge tone={tono}>{etiqueta}</Badge>
}

/** Q-63: el origen es un dato, no un estado: WhatsApp en info y Manual en neutral. */
export function OrigenBadge({ origen }: { origen: OrigenPedido }) {
  return <Badge tone={origen === 'WHATSAPP' ? 'info' : 'neutral'}>{ORIGEN_PEDIDO[origen]}</Badge>
}
