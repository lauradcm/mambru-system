import { Link } from 'react-router'
import type { DashboardAdmin } from '@/features/dashboard/types/dashboard.types'
import { ESTADO_PEDIDO } from '@/features/pedidos'
import { formatFechaHora, formatSoles } from '@/shared/lib/format'
import { Badge, type Columna, DataTable, EmptyState } from '@/shared/ui'

type Pedido = DashboardAdmin['pedidos_recientes'][number]

const COLUMNAS: Columna<Pedido>[] = [
  {
    id: 'codigo',
    encabezado: 'Pedido',
    celda: (p) => (
      <Link to={`/pedidos/${p.id}`} className="font-semibold text-info-text hover:underline">
        {p.codigo}
      </Link>
    ),
  },
  {
    id: 'cliente',
    encabezado: 'Cliente',
    celda: (p) => p.cliente ?? <span className="text-muted">Sin cliente</span>,
  },
  {
    id: 'fecha',
    encabezado: 'Creado',
    celda: (p) => formatFechaHora(p.creado_en),
    className: 'whitespace-nowrap',
  },
  {
    id: 'total',
    encabezado: 'Total',
    celda: (p) => formatSoles(p.total),
    className: 'text-right tabular-nums',
  },
  {
    id: 'estado',
    encabezado: 'Estado',
    celda: (p) => (
      <Badge tone={ESTADO_PEDIDO[p.estado].tono}>{ESTADO_PEDIDO[p.estado].etiqueta}</Badge>
    ),
  },
]

export function PedidosRecientes({ pedidos }: { pedidos: Pedido[] }) {
  return (
    <DataTable
      columnas={COLUMNAS}
      filas={pedidos}
      idFila={(p) => p.id}
      etiqueta="Pedidos recientes"
      vacio={<EmptyState title="Aún no hay pedidos" />}
      tarjeta={(p) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <Link to={`/pedidos/${p.id}`} className="font-semibold text-info-text">
              {p.codigo}
            </Link>
            <span className="text-[13px] text-muted">{p.cliente ?? 'Sin cliente'}</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="tabular-nums">{formatSoles(p.total)}</span>
            <Badge tone={ESTADO_PEDIDO[p.estado].tono}>{ESTADO_PEDIDO[p.estado].etiqueta}</Badge>
          </div>
        </div>
      )}
    />
  )
}
