import { History } from 'lucide-react'
import {
  ETIQUETA_ORIGEN,
  ETIQUETA_TIPO,
  signo,
  TONO_TIPO,
} from '@/features/inventario/lib/etiquetas'
import type { Movimiento } from '@/features/inventario/types/inventario.types'
import { formatCantidad, formatFechaHora } from '@/shared/lib/format'
import { Badge, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface MovimientosTableProps {
  movimientos: Movimiento[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  hayFiltros: boolean
}

const numero = 'tabular-nums text-right'

/** CUS-13: solo lectura; no hay acciones de editar ni borrar (BR-010). */
export function MovimientosTable(props: MovimientosTableProps) {
  const { movimientos, cargando, error, onReintentar, hayFiltros } = props
  const columnas: Columna<Movimiento>[] = [
    {
      id: 'fecha',
      encabezado: 'Fecha',
      className: 'whitespace-nowrap text-muted',
      celda: (m) => <time dateTime={m.creado_en}>{formatFechaHora(m.creado_en)}</time>,
    },
    {
      id: 'item',
      encabezado: 'Material o producto',
      celda: (m) => (
        <div>
          <p className="font-medium">{m.item}</p>
          <p className="text-[13px] text-muted">
            {m.tipo_item === 'MATERIAL' ? 'Material' : 'Producto'}
          </p>
        </div>
      ),
    },
    {
      id: 'tipo',
      encabezado: 'Tipo',
      celda: (m) => <Badge tone={TONO_TIPO[m.tipo]}>{ETIQUETA_TIPO[m.tipo]}</Badge>,
    },
    {
      id: 'cantidad',
      encabezado: 'Cantidad',
      className: numero,
      celda: (m) => `${signo(m.tipo)}${formatCantidad(m.cantidad)}`,
    },
    {
      id: 'resultante',
      encabezado: 'Queda',
      className: numero,
      celda: (m) => `${formatCantidad(m.stock_resultante)}${m.unidad ? ` ${m.unidad}` : ''}`,
    },
    { id: 'origen', encabezado: 'Origen', celda: (m) => ETIQUETA_ORIGEN[m.origen] },
    {
      id: 'usuario',
      encabezado: 'Usuario',
      className: 'text-muted',
      celda: (m) => m.usuario ?? 'Otro usuario',
    },
    {
      id: 'motivo',
      encabezado: 'Motivo',
      className: 'max-w-64 text-[13px]',
      celda: (m) => m.motivo ?? <span className="text-muted">—</span>,
    },
  ]
  return (
    <DataTable
      etiqueta="Historial de movimientos"
      columnas={columnas}
      filas={movimientos}
      idFila={(m) => m.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(m) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{m.item}</p>
            <Badge tone={TONO_TIPO[m.tipo]}>{ETIQUETA_TIPO[m.tipo]}</Badge>
          </div>
          <p className="tabular-nums">
            {signo(m.tipo)}
            {formatCantidad(m.cantidad)} · queda {formatCantidad(m.stock_resultante)}
            {m.unidad ? ` ${m.unidad}` : ''}
          </p>
          <p className="text-[13px] text-muted">
            {formatFechaHora(m.creado_en)} · {ETIQUETA_ORIGEN[m.origen]} ·{' '}
            {m.usuario ?? 'Otro usuario'}
          </p>
          {m.motivo && <p className="text-[13px]">“{m.motivo}”</p>}
        </div>
      )}
      vacio={
        <EmptyState
          icon={<History size={20} />}
          title={
            hayFiltros ? 'Ningún movimiento coincide con los filtros' : 'Aún no hay movimientos'
          }
        />
      }
    />
  )
}
