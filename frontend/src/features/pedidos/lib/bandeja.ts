import { ESTADO_PEDIDO } from '@/features/pedidos/lib/etiquetas'
import type { EstadoPedido, PedidoResumen } from '@/features/pedidos/types/pedidos.types'

/** Pestañas de la lista: la bandeja de WhatsApp más los estados (CUS-22, CUS-23). */
export type Pestana = 'WHATSAPP' | EstadoPedido

export const PESTANAS: Pestana[] = ['WHATSAPP', ...(Object.keys(ESTADO_PEDIDO) as EstadoPedido[])]

export const esBorradorWhatsapp = (p: Pick<PedidoResumen, 'estado' | 'origen'>) =>
  p.estado === 'BORRADOR' && p.origen === 'WHATSAPP'

/** Un borrador de WhatsApp aparece solo en su bandeja, no en "Borradores". */
export function enPestana(p: PedidoResumen, pestana: Pestana): boolean {
  if (pestana === 'WHATSAPP') return esBorradorWhatsapp(p)
  return p.estado === pestana && !esBorradorWhatsapp(p)
}

export function etiquetaPestana(pestana: Pestana): string {
  return pestana === 'WHATSAPP' ? 'Borradores de WhatsApp' : ESTADO_PEDIDO[pestana].plural
}
