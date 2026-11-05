import type { OrigenMovimiento, TipoMovimiento } from '@/features/inventario/types/inventario.types'
import type { BadgeTone } from '@/shared/ui'

export const ETIQUETA_TIPO: Record<TipoMovimiento, string> = {
  ENTRADA: 'Entrada',
  SALIDA: 'Salida',
  AJUSTE: 'Ajuste',
}

export const TONO_TIPO: Record<TipoMovimiento, BadgeTone> = {
  ENTRADA: 'success',
  SALIDA: 'neutral',
  AJUSTE: 'info',
}

export const ETIQUETA_ORIGEN: Record<OrigenMovimiento, string> = {
  COMPRA: 'Compra',
  CONSUMO: 'Consumo de producción',
  PRODUCCION: 'Producción',
  MERMA: 'Merma',
  ENTREGA: 'Entrega',
  DEVOLUCION: 'Devolución',
  AJUSTE: 'Manual',
}

/** `+5` en entradas, `−5` en salidas; en ajustes la diferencia va sin signo (Q-32). */
export function signo(tipo: TipoMovimiento): string {
  if (tipo === 'ENTRADA') return '+'
  if (tipo === 'SALIDA') return '−'
  return '±'
}
