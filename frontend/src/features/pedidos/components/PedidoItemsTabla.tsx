import type { PedidoItem } from '@/features/pedidos/types/pedidos.types'
import { formatCantidad, formatSoles } from '@/shared/lib/format'
import { type Columna, DataTable } from '@/shared/ui'

/** Ítems con lo reservado (acumulado) y lo entregado. */
export function PedidoItemsTabla({ items }: { items: PedidoItem[] }) {
  const columnas: Columna<PedidoItem>[] = [
    {
      id: 'producto',
      encabezado: 'Producto',
      celda: (i) => <span className="font-medium">{i.producto.nombre}</span>,
    },
    {
      id: 'cantidad',
      encabezado: 'Pedido',
      className: 'tabular-nums',
      celda: (i) => formatCantidad(i.cantidad),
    },
    {
      id: 'reservado',
      encabezado: 'Reservado',
      className: 'tabular-nums',
      celda: (i) => formatCantidad(i.cantidad_reservada),
    },
    {
      id: 'entregado',
      encabezado: 'Entregado',
      className: 'tabular-nums',
      celda: (i) => formatCantidad(i.cantidad_entregada),
    },
    {
      id: 'subtotal',
      encabezado: 'Subtotal',
      className: 'text-right tabular-nums',
      celda: (i) => formatSoles(i.cantidad * i.precio_unitario),
    },
  ]
  return (
    <DataTable
      etiqueta="Productos del pedido"
      columnas={columnas}
      filas={items}
      idFila={(i) => i.id}
      vacio={null}
      tarjeta={(i) => (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between gap-2">
            <span className="font-medium">{i.producto.nombre}</span>
            <span className="font-semibold tabular-nums">
              {formatSoles(i.cantidad * i.precio_unitario)}
            </span>
          </div>
          <span className="text-[13px] text-muted tabular-nums">
            Pedido {formatCantidad(i.cantidad)} · reservado {formatCantidad(i.cantidad_reservada)} ·
            entregado {formatCantidad(i.cantidad_entregada)}
          </span>
        </div>
      )}
    />
  )
}
