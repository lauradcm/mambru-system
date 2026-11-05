import type { PedidoItem } from '@/features/pedidos/types/pedidos.types'

const aNumero = (v: string) => (v.trim() === '' ? 0 : Number(v.trim().replace(',', '.')))

/** Arma la entrega: sin ítems si es todo lo pendiente (entrega total), o los que se eligieron. */
export function armarEntrega(items: PedidoItem[], cantidades: Record<string, string>) {
  const lineas = items.map((i) => ({
    producto_id: i.producto_id,
    cantidad: aNumero(cantidades[i.producto_id] ?? ''),
    pendiente: i.cantidad - i.cantidad_entregada,
  }))
  const error = lineas.find(
    (l) => !Number.isFinite(l.cantidad) || l.cantidad < 0 || l.cantidad > l.pendiente,
  )
  const elegidas = lineas.filter((l) => l.cantidad > 0)
  const total = lineas.every((l) => l.cantidad === l.pendiente)
  return {
    valido: !error && elegidas.length > 0,
    total,
    items: total
      ? undefined
      : elegidas.map(({ producto_id, cantidad }) => ({ producto_id, cantidad })),
  }
}
