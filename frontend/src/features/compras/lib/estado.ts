import type { EstadoCompra } from '@/features/compras/types/compras.types'
import type { BadgeTone } from '@/shared/ui'

/** Colores de docs/05-design-system.md: Parcial = warning, Recibida = success (Q-40). */
export const ESTADO_COMPRA: Record<EstadoCompra, { etiqueta: string; tono: BadgeTone }> = {
  PENDIENTE: { etiqueta: 'Pendiente', tono: 'info' },
  PARCIAL: { etiqueta: 'Parcial', tono: 'warning' },
  RECIBIDA: { etiqueta: 'Recibida', tono: 'success' },
}
