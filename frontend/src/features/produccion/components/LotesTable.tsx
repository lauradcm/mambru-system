import { Factory } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoLoteBadge } from '@/features/produccion/components/EstadoLoteBadge'
import { ORIGEN_LOTE } from '@/features/produccion/lib/etiquetas'
import type { LoteResumen } from '@/features/produccion/types/produccion.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatCantidad } from '@/shared/lib/format'
import { type Columna, DataTable, EmptyState } from '@/shared/ui'

interface LotesTableProps {
  lotes: LoteResumen[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  vacio: string
}

const cantidad = (n: number | null) => (n === null ? '—' : formatCantidad(n))

/** Diferencia = planificado − producido: positiva si faltó, negativa si sobró. */
function Diferencia({ l }: { l: LoteResumen }) {
  if (l.diferencia === null) return <span className="text-muted">—</span>
  if (l.diferencia === 0) return <span>0</span>
  return (
    <span
      className={
        l.diferencia > 0 ? 'font-medium text-danger-text' : 'font-medium text-success-text'
      }
    >
      {l.diferencia > 0
        ? `faltaron ${formatCantidad(l.diferencia)}`
        : `sobraron ${formatCantidad(-l.diferencia)}`}
    </span>
  )
}

function Numero({ l }: { l: LoteResumen }) {
  return (
    <Link
      to={`${SECCIONES.produccion.path}/lotes/${l.id}`}
      className="font-semibold text-info-text hover:underline"
    >
      {l.numero}
    </Link>
  )
}

export function LotesTable({ lotes, cargando, error, onReintentar, vacio }: LotesTableProps) {
  const columnas: Columna<LoteResumen>[] = [
    { id: 'numero', encabezado: 'Lote', celda: (l) => <Numero l={l} /> },
    { id: 'producto', encabezado: 'Producto', celda: (l) => l.producto.nombre },
    {
      id: 'planificado',
      encabezado: 'Planificado',
      className: 'tabular-nums',
      celda: (l) => cantidad(l.cantidad_planificada),
    },
    {
      id: 'producido',
      encabezado: 'Producido',
      className: 'tabular-nums',
      celda: (l) => cantidad(l.cantidad_producida),
    },
    {
      id: 'diferencia',
      encabezado: 'Diferencia',
      className: 'tabular-nums',
      celda: (l) => <Diferencia l={l} />,
    },
    { id: 'origen', encabezado: 'Origen', celda: (l) => ORIGEN_LOTE[l.origen] },
    { id: 'estado', encabezado: 'Estado', celda: (l) => <EstadoLoteBadge estado={l.estado} /> },
  ]
  return (
    <DataTable
      etiqueta="Lotes"
      columnas={columnas}
      filas={lotes}
      idFila={(l) => l.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(l) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <Numero l={l} />
            <EstadoLoteBadge estado={l.estado} />
          </div>
          <p>{l.producto.nombre}</p>
          <p className="text-[13px] text-muted tabular-nums">
            {ORIGEN_LOTE[l.origen]} · planificado {cantidad(l.cantidad_planificada)} · producido{' '}
            {cantidad(l.cantidad_producida)}
          </p>
          <p className="text-[13px]">
            <Diferencia l={l} />
          </p>
        </div>
      )}
      vacio={<EmptyState icon={<Factory size={20} />} title={vacio} />}
    />
  )
}
