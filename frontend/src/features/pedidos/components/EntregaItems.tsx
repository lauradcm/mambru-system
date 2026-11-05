import type { PedidoItem } from '@/features/pedidos/types/pedidos.types'
import { formatCantidad } from '@/shared/lib/format'
import { Input } from '@/shared/ui'

interface EntregaItemsProps {
  items: PedidoItem[]
  cantidades: Record<string, string>
  onCambiar: (productoId: string, valor: string) => void
}

/** Cantidad a entregar por producto; viene con todo lo pendiente (entrega total). */
export function EntregaItems({ items, cantidades, onCambiar }: EntregaItemsProps) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((i) => {
        const pendiente = i.cantidad - i.cantidad_entregada
        const id = `entregar-${i.producto_id}`
        return (
          <li
            key={i.producto_id}
            className="flex flex-col gap-2 rounded-control border border-border p-4"
          >
            <label htmlFor={id} className="flex flex-col text-base">
              <span className="font-semibold">{i.producto.nombre}</span>
              <span className="text-muted">
                Cantidad a entregar · faltan {formatCantidad(pendiente)} de{' '}
                {formatCantidad(i.cantidad)}
              </span>
            </label>
            <Input
              id={id}
              inputMode="decimal"
              disabled={pendiente <= 0}
              value={cantidades[i.producto_id] ?? ''}
              onChange={(e) => onCambiar(i.producto_id, e.target.value)}
              className="text-lg"
            />
          </li>
        )
      })}
    </ul>
  )
}
