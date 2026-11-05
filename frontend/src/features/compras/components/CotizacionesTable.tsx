import { ReceiptText } from 'lucide-react'
import { Evidencia } from '@/features/compras/components/Evidencia'
import { formatPrecioUnitario } from '@/features/compras/lib/precio'
import type { Cotizacion } from '@/features/compras/types/compras.types'
import { formatFecha, formatSoles } from '@/shared/lib/format'
import { type Columna, DataTable, EmptyState } from '@/shared/ui'

interface CotizacionesTableProps {
  cotizaciones: Cotizacion[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  vacio: string
}

const titulo = (c: Cotizacion) => `${c.material.nombre} · ${c.proveedor.razon_social}`

/** CUS-05: cotizaciones registradas (precio por millar y unitario, BR-006). */
export function CotizacionesTable(props: CotizacionesTableProps) {
  const { cotizaciones, cargando, error, onReintentar, vacio } = props
  const columnas: Columna<Cotizacion>[] = [
    {
      id: 'fecha',
      encabezado: 'Fecha',
      className: 'tabular-nums',
      celda: (c) => formatFecha(c.fecha),
    },
    {
      id: 'material',
      encabezado: 'Material',
      celda: (c) => (
        <div>
          <p className="font-medium">{c.material.nombre}</p>
          <p className="text-[13px] text-muted">{c.proveedor.razon_social}</p>
        </div>
      ),
    },
    {
      id: 'millar',
      encabezado: 'Por millar',
      className: 'text-right tabular-nums',
      celda: (c) => formatSoles(c.precio_millar),
    },
    {
      id: 'unitario',
      encabezado: 'Unitario',
      className: 'text-right font-medium tabular-nums',
      celda: (c) => formatPrecioUnitario(c.precio_unitario),
    },
    {
      id: 'evidencia',
      encabezado: 'Evidencia',
      className: 'text-right',
      celda: (c) => <Evidencia path={c.evidencia_path} titulo={titulo(c)} />,
    },
  ]

  return (
    <DataTable
      etiqueta="Cotizaciones"
      columnas={columnas}
      filas={cotizaciones}
      idFila={(c) => c.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(c) => (
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{c.material.nombre}</p>
              <p className="text-[13px] text-muted">
                {c.proveedor.razon_social} · {formatFecha(c.fecha)}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="font-semibold">{formatPrecioUnitario(c.precio_unitario)}</p>
              <p className="text-[13px] text-muted">{formatSoles(c.precio_millar)} el millar</p>
            </div>
          </div>
          <Evidencia path={c.evidencia_path} titulo={titulo(c)} />
        </div>
      )}
      vacio={<EmptyState icon={<ReceiptText size={20} />} title={vacio} />}
    />
  )
}
