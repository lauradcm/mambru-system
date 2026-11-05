import type {
  EstadoComanda,
  EstadoPedido,
  MedioPago,
  OrigenPedido,
} from '@/features/pedidos/types/pedidos.types'
import type { BadgeTone } from '@/shared/ui'

/** Colores de docs/05-design-system.md (Borrador neutral, Confirmado info, Entregado success,
 * Cancelado danger). */
export const ESTADO_PEDIDO: Record<
  EstadoPedido,
  { etiqueta: string; tono: BadgeTone; plural: string }
> = {
  BORRADOR: { etiqueta: 'Borrador', tono: 'neutral', plural: 'Borradores' },
  CONFIRMADO: { etiqueta: 'Confirmado', tono: 'info', plural: 'Confirmados' },
  ENTREGADO: { etiqueta: 'Entregado', tono: 'success', plural: 'Entregados' },
  CANCELADO: { etiqueta: 'Cancelado', tono: 'danger', plural: 'Cancelados' },
}

export const ORIGEN_PEDIDO: Record<OrigenPedido, string> = {
  MANUAL: 'Manual',
  WHATSAPP: 'WhatsApp',
}

export const MEDIO_PAGO: Record<MedioPago, string> = {
  EFECTIVO: 'Efectivo',
  YAPE: 'Yape',
  PLIN: 'Plin',
  TRANSFERENCIA: 'Transferencia',
}

/** Colores de docs/05-design-system.md; Pendiente no figura (Q-64: neutral). */
export const ESTADO_COMANDA: Record<EstadoComanda, { etiqueta: string; tono: BadgeTone }> = {
  PENDIENTE: { etiqueta: 'Pendiente', tono: 'neutral' },
  REQUIERE_PRODUCCION: { etiqueta: 'Requiere producción', tono: 'warning' },
  EN_ALISTAMIENTO: { etiqueta: 'En alistamiento', tono: 'info' },
  LISTA: { etiqueta: 'Lista', tono: 'success' },
  ENTREGADA: { etiqueta: 'Entregada', tono: 'success' },
  CANCELADA: { etiqueta: 'Cancelada', tono: 'danger' },
}
