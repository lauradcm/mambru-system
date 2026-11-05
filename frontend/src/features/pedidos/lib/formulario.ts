import type { PedidoFormInput } from '@/features/pedidos/types/pedidos.schemas'
import type { PedidoDetalle } from '@/features/pedidos/types/pedidos.types'

export const FILA = { producto_id: '', cantidad: '' }

export function valoresIniciales(p?: PedidoDetalle | null): PedidoFormInput {
  if (!p) return { cliente_id: '', tipo_entrega: 'INMEDIATA', fecha_entrega: '', items: [FILA] }
  return {
    cliente_id: p.cliente?.id ?? '',
    tipo_entrega: p.tipo_entrega,
    fecha_entrega: p.fecha_entrega ?? '',
    // Un borrador de WhatsApp llega sin productos: el Trabajador los completa.
    items: p.items.length
      ? p.items.map((i) => ({ producto_id: i.producto_id, cantidad: String(i.cantidad) }))
      : [FILA],
  }
}
