import { formatCantidad } from '@/shared/lib/format'

/** Vista previa (BR-022 la decide el servidor al confirmar): ¿alcanza lo disponible? */
export function disponibilidad(
  disponible: number,
  cantidad: number,
): { tono: 'success' | 'warning'; texto: string } {
  if (cantidad > disponible) {
    return {
      tono: 'warning',
      texto: `Faltan ${formatCantidad(cantidad - Math.max(disponible, 0))}, requiere producción`,
    }
  }
  return { tono: 'success', texto: `Disponible: ${formatCantidad(disponible)}` }
}

const aNumero = (v: string | number) =>
  typeof v === 'number' ? v : Number(v.trim().replace(',', '.'))

/** Total en vivo (el real lo calcula el servidor con precio_venta). */
export function totalPedido(
  items: { producto_id: string; cantidad: string | number }[],
  precio: (productoId: string) => number | undefined,
): number {
  const total = items.reduce((t, i) => {
    const n = aNumero(i.cantidad)
    const p = precio(i.producto_id)
    return Number.isFinite(n) && n > 0 && p !== undefined ? t + n * p : t
  }, 0)
  return Math.round(total * 100) / 100
}
