import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoCompraBadge } from '@/features/compras/components/EstadoCompraBadge'
import type { CompraResumen } from '@/features/compras/types/compras.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatFecha, formatSoles } from '@/shared/lib/format'
import { type Columna, DataTable, EmptyState } from '@/shared/ui'

interface ComprasTableProps {
  compras: CompraResumen[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  vacio: { titulo: string; descripcion?: string }
}

function Codigo({ c }: { c: CompraResumen }) {
  return (
    <Link
      to={`${SECCIONES.compras.path}/${c.id}`}
      className="font-semibold text-info-text hover:underline"
    >
      {c.codigo}
    </Link>
  )
}

export function ComprasTable({ compras, cargando, error, onReintentar, vacio }: ComprasTableProps) {
  const columnas: Columna<CompraResumen>[] = [
    { id: 'codigo', encabezado: 'Código', celda: (c) => <Codigo c={c} /> },
    {
      id: 'fecha',
      encabezado: 'Fecha',
      className: 'tabular-nums',
      celda: (c) => formatFecha(c.fecha),
    },
    { id: 'proveedor', encabezado: 'Proveedor', celda: (c) => c.proveedor.razon_social },
    { id: 'estado', encabezado: 'Estado', celda: (c) => <EstadoCompraBadge estado={c.estado} /> },
    {
      id: 'total',
      encabezado: 'Total',
      className: 'text-right font-medium tabular-nums',
      celda: (c) => formatSoles(c.total),
    },
  ]

  return (
    <DataTable
      etiqueta="Compras"
      columnas={columnas}
      filas={compras}
      idFila={(c) => c.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(c) => (
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Codigo c={c} />
            <p className="text-[13px] text-muted">
              {c.proveedor.razon_social} · {formatFecha(c.fecha)}
            </p>
            <EstadoCompraBadge estado={c.estado} />
          </div>
          <p className="font-semibold tabular-nums">{formatSoles(c.total)}</p>
        </div>
      )}
      vacio={
        <EmptyState
          icon={<ShoppingCart size={20} />}
          title={vacio.titulo}
          description={vacio.descripcion}
        />
      }
    />
  )
}
