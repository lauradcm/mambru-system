import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoPedidoBadge, OrigenBadge } from '@/features/pedidos/components/EstadoPedidoBadge'
import { textoEntrega } from '@/features/pedidos/lib/entrega'
import type { PedidoResumen } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatSoles } from '@/shared/lib/format'
import { type Columna, DataTable, EmptyState } from '@/shared/ui'

interface PedidosTableProps {
  pedidos: PedidoResumen[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  vacio: string
}

function Codigo({ p }: { p: PedidoResumen }) {
  return (
    <Link
      to={`${SECCIONES.pedidos.path}/${p.id}`}
      className="font-semibold text-info-text hover:underline"
    >
      {p.codigo}
    </Link>
  )
}

export function PedidosTable({ pedidos, cargando, error, onReintentar, vacio }: PedidosTableProps) {
  const columnas: Columna<PedidoResumen>[] = [
    { id: 'codigo', encabezado: 'Código', celda: (p) => <Codigo p={p} /> },
    {
      id: 'cliente',
      encabezado: 'Cliente',
      celda: (p) => p.cliente?.nombre ?? <span className="text-muted">Sin cliente</span>,
    },
    { id: 'origen', encabezado: 'Origen', celda: (p) => <OrigenBadge origen={p.origen} /> },
    {
      id: 'total',
      encabezado: 'Total',
      className: 'text-right tabular-nums',
      celda: (p) => formatSoles(p.total),
    },
    {
      id: 'saldo',
      encabezado: 'Saldo',
      className: 'text-right tabular-nums',
      celda: (p) => formatSoles(p.saldo),
    },
    {
      id: 'entrega',
      encabezado: 'Entrega',
      className: 'tabular-nums',
      celda: (p) => textoEntrega(p.tipo_entrega, p.fecha_entrega),
    },
    { id: 'estado', encabezado: 'Estado', celda: (p) => <EstadoPedidoBadge estado={p.estado} /> },
  ]
  return (
    <DataTable
      etiqueta="Pedidos"
      columnas={columnas}
      filas={pedidos}
      idFila={(p) => p.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(p) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <Codigo p={p} />
            <EstadoPedidoBadge estado={p.estado} />
          </div>
          <p>{p.cliente?.nombre ?? 'Sin cliente'}</p>
          <p className="text-[13px] text-muted tabular-nums">
            {textoEntrega(p.tipo_entrega, p.fecha_entrega)} · total {formatSoles(p.total)} · saldo{' '}
            {formatSoles(p.saldo)}
          </p>
        </div>
      )}
      vacio={<EmptyState icon={<ShoppingBag size={20} />} title={vacio} />}
    />
  )
}
