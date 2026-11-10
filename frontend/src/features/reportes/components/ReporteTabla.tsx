import { formatValor } from '@/features/reportes/lib/valores'
import type { Reporte } from '@/features/reportes/types/reportes.types'
import { cn } from '@/shared/lib/cn'
import { Badge, type Columna, DataTable, EmptyState } from '@/shared/ui'

type Fila = Reporte['filas'][number]

interface Props {
  reporte: Reporte | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
}

/** Tabla del reporte con las columnas que declara el backend (también son las del Excel). */
export function ReporteTabla({ reporte, cargando, error, onReintentar }: Props) {
  const columnas: Columna<Fila>[] = (reporte?.columnas ?? []).map((c) => ({
    id: c.clave,
    encabezado: c.titulo,
    className: cn(c.formato !== 'texto' && 'text-right tabular-nums whitespace-nowrap'),
    celda: (f) =>
      c.clave === 'nombre' && f.bajo_minimo === true ? (
        <span className="flex flex-wrap items-center gap-2">
          {formatValor(f[c.clave], c.formato)}
          <Badge tone="warning">Bajo mínimo</Badge>
        </span>
      ) : (
        formatValor(f[c.clave], c.formato)
      ),
  }))
  return (
    <DataTable
      columnas={columnas}
      filas={reporte?.filas}
      idFila={(f) => [f.tipo, f.codigo, f.causa].filter(Boolean).join('|')}
      etiqueta={`Detalle del reporte de ${reporte?.titulo.toLowerCase() ?? ''}`}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      vacio={
        <EmptyState
          title="Sin datos en estos periodos"
          description="Prueba con otras fechas o importa el histórico de ventas."
        />
      }
    />
  )
}
