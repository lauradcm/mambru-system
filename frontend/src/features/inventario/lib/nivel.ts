import type { BadgeTone } from '@/shared/ui'

export type Nivel = 'success' | 'warning' | 'danger'

/** Hasta 120 % del mínimo se considera "cerca del mínimo". */
export const UMBRAL_CERCA = 1.2

/** BR-012: bajo el mínimo → danger; hasta 120 % del mínimo → warning; si no → success. */
export function nivelStock(stock: number, minimo: number): Nivel {
  if (stock < minimo) return 'danger'
  if (minimo > 0 && stock <= minimo * UMBRAL_CERCA) return 'warning'
  return 'success'
}

export const ETIQUETA_NIVEL: Record<Nivel, string> = {
  success: 'Suficiente',
  warning: 'Cerca del mínimo',
  danger: 'Bajo el mínimo',
}

export const TONO_NIVEL: Record<Nivel, BadgeTone> = {
  success: 'success',
  warning: 'warning',
  danger: 'danger',
}

/** Llenado de la barra (0–100): el mínimo queda en la mitad. Sin mínimo, la barra va llena. */
export function porcentajeBarra(stock: number, minimo: number): number {
  if (minimo <= 0) return stock > 0 ? 100 : 0
  return Math.min(100, Math.round((stock / (minimo * 2)) * 100))
}
