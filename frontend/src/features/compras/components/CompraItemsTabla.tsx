import { formatPrecioUnitario } from '@/features/compras/lib/precio'
import type { CompraItem } from '@/features/compras/types/compras.types'
import { formatCantidad, formatSoles } from '@/shared/lib/format'
import { type Columna, DataTable } from '@/shared/ui'

const pendiente = (i: CompraItem) => Math.max(i.cantidad - i.cantidad_recibida, 0)
const cant = (n: number, i: CompraItem) => `${formatCantidad(n)} ${i.material.unidad}`

/** Ítems de la compra con lo pedido, lo recibido y lo pendiente. */
export function CompraItemsTabla({ items }: { items: CompraItem[] }) {
  const columnas: Columna<CompraItem>[] = [
    {
      id: 'material',
      encabezado: 'Material',
      celda: (i) => <span className="font-medium">{i.material.nombre}</span>,
    },
    {
      id: 'pedido',
      encabezado: 'Pedido',
      className: 'tabular-nums',
      celda: (i) => cant(i.cantidad, i),
    },
    {
      id: 'recibido',
      encabezado: 'Recibido',
      className: 'tabular-nums',
      celda: (i) => cant(i.cantidad_recibida, i),
    },
    {
      id: 'pendiente',
      encabezado: 'Pendiente',
      className: 'tabular-nums',
      celda: (i) => cant(pendiente(i), i),
    },
    {
      id: 'precio',
      encabezado: 'Precio unitario',
      className: 'text-right tabular-nums',
      celda: (i) => formatPrecioUnitario(i.precio_unitario),
    },
    {
      id: 'subtotal',
      encabezado: 'Subtotal',
      className: 'text-right font-medium tabular-nums',
      celda: (i) => formatSoles(i.cantidad * i.precio_unitario),
    },
  ]
  return (
    <DataTable
      etiqueta="Materiales de la compra"
      columnas={columnas}
      filas={items}
      idFila={(i) => i.id}
      vacio={null}
      tarjeta={(i) => (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between gap-2">
            <p className="font-medium">{i.material.nombre}</p>
            <p className="font-semibold tabular-nums">
              {formatSoles(i.cantidad * i.precio_unitario)}
            </p>
          </div>
          <p className="text-[13px] text-muted tabular-nums">
            Recibido {cant(i.cantidad_recibida, i)} de {cant(i.cantidad, i)} ·{' '}
            {formatPrecioUnitario(i.precio_unitario)} c/u
          </p>
        </div>
      )}
    />
  )
}
