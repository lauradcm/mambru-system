import type { FormatoValor } from '@/features/reportes/types/reportes.types'
import { formatCantidad, formatFecha, formatSoles } from '@/shared/lib/format'

/** Texto de una celda o resumen según el formato que declara el backend. */
export function formatValor(valor: unknown, formato: FormatoValor): string {
  if (valor === null || valor === undefined || valor === '') return '—'
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No'
  if (formato === 'soles') return formatSoles(Number(valor))
  if (formato === 'numero') return formatCantidad(Number(valor))
  if (formato === 'fecha') return formatFecha(String(valor))
  if (valor === 'MATERIAL') return 'Material'
  if (valor === 'PRODUCTO') return 'Producto'
  return String(valor)
}
