import type { Producto } from '@/features/inventario/types/inventario.types'
import { formatCantidad, formatSoles } from '@/shared/lib/format'
import { Badge, Card } from '@/shared/ui'

function Dato({
  etiqueta,
  valor,
  destacado,
}: {
  etiqueta: string
  valor: string
  destacado?: boolean
}) {
  return (
    <div className="rounded-control bg-bg px-4 py-3">
      <dt className="text-[13px] text-muted">{etiqueta}</dt>
      <dd className={destacado ? 'text-2xl font-semibold tabular-nums' : 'text-xl tabular-nums'}>
        {valor}
      </dd>
    </div>
  )
}

export function ProductoFicha({ producto }: { producto: Producto }) {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-muted">
          {producto.codigo} · {producto.categoria}
        </span>
        <Badge tone={producto.activo ? 'success' : 'neutral'}>
          {producto.activo ? 'Activo' : 'Inactivo'}
        </Badge>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Dato etiqueta="Precio de venta" valor={formatSoles(producto.precio_venta)} />
        <Dato etiqueta="Stock físico" valor={formatCantidad(producto.stock_actual)} />
        <Dato etiqueta="Reservado" valor={formatCantidad(producto.stock_reservado)} />
        <Dato etiqueta="Disponible" valor={formatCantidad(producto.stock_disponible)} destacado />
      </dl>
    </Card>
  )
}
