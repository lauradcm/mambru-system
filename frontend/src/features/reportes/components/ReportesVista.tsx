import { useState } from 'react'
import { ComparativoChart } from '@/features/reportes/components/ComparativoChart'
import { ExportarBotones } from '@/features/reportes/components/ExportarBotones'
import { FiltrosPeriodo } from '@/features/reportes/components/FiltrosPeriodo'
import { ReporteTabla } from '@/features/reportes/components/ReporteTabla'
import { TipoReporteCards } from '@/features/reportes/components/TipoReporteCards'
import { useReporte } from '@/features/reportes/hooks/useReportes'
import { errorDeFiltros, mesEnCurso } from '@/features/reportes/lib/periodos'
import { formatValor } from '@/features/reportes/lib/valores'
import type { FiltrosReporte, TipoReporte } from '@/features/reportes/types/reportes.types'
import { fechaHoy } from '@/shared/lib/format'
import { Card, Skeleton, StatCard } from '@/shared/ui'

/** CUS-30: tipo, periodos, resumen comparado, gráfico, tabla y exportación. */
export function ReportesVista() {
  const [tipo, setTipo] = useState<TipoReporte>('ventas')
  const [filtros, setFiltros] = useState<FiltrosReporte>(() => mesEnCurso(fechaHoy()))
  const error = errorDeFiltros(filtros)
  const reporte = useReporte(tipo, filtros, error === null)
  const r = reporte.data

  return (
    <div className="flex flex-col gap-6">
      <TipoReporteCards activo={tipo} onCambiar={setTipo} />
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-base font-semibold">Periodo</h2>
          <ExportarBotones tipo={tipo} filtros={filtros} deshabilitado={error !== null || !r} />
        </div>
        <FiltrosPeriodo filtros={filtros} onCambiar={setFiltros} error={error} />
      </Card>
      {!r ? (
        <Skeleton className="h-96 rounded-card" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12" aria-busy={reporte.isFetching}>
          <div className="lg:col-span-4 lg:self-start">
            <StatCard
              titulo={r.resumen.titulo}
              valor={formatValor(r.resumen.actual, r.resumen.formato)}
              variacion={r.resumen.variacion ?? undefined}
              periodo="vs. comparación"
              extra={
                <span className="text-[13px] text-muted">
                  Antes: {formatValor(r.resumen.anterior, r.resumen.formato)}
                </span>
              }
            />
          </div>
          <Card tint className="lg:col-span-8">
            <ComparativoChart reporte={r} />
          </Card>
        </div>
      )}
      <Card title={r ? `Detalle de ${r.titulo.toLowerCase()}` : 'Detalle'}>
        <ReporteTabla
          reporte={r}
          cargando={reporte.isPending && error === null}
          error={reporte.isError ? reporte.error.message : null}
          onReintentar={() => reporte.refetch()}
        />
      </Card>
    </div>
  )
}
