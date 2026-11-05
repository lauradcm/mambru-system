import type { EstadoLote, OrigenLote, Periodo } from '@/features/produccion/types/produccion.types'
import type { BadgeTone } from '@/shared/ui'

/** Colores de docs/05-design-system.md: En proceso = info; Terminado = success (Q-44). */
export const ESTADO_LOTE: Record<EstadoLote, { etiqueta: string; tono: BadgeTone }> = {
  EN_PROCESO: { etiqueta: 'En proceso', tono: 'info' },
  TERMINADO: { etiqueta: 'Terminado', tono: 'success' },
}

export const ORIGEN_LOTE: Record<OrigenLote, string> = { PEDIDO: 'Pedido', STOCK: 'Stock' }

export const PERIODO: Record<Periodo, string> = {
  DIARIA: 'Hoy',
  SEMANAL: 'Esta semana',
  MENSUAL: 'Este mes',
}

export const PERIODO_META: Record<Periodo, string> = {
  DIARIA: 'Diaria',
  SEMANAL: 'Semanal',
  MENSUAL: 'Mensual',
}
