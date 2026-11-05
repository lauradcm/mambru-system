import { useResumenProduccion } from '@/features/produccion/hooks/useProduccion'
import { formatCantidad } from '@/shared/lib/format'
import { Skeleton, StatCard } from '@/shared/ui'

/** Tres tarjetas: lotes en proceso, unidades producidas hoy y registros de merma del mes. */
export function ResumenProduccion() {
  const resumen = useResumenProduccion()
  if (resumen.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-28 w-full rounded-card" />
        ))}
      </div>
    )
  }
  if (resumen.isError) {
    return (
      <p role="alert" className="text-danger-text">
        {resumen.error.message}
      </p>
    )
  }
  const { enProceso, producidoHoy, mermasDelMes } = resumen.data
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard titulo="Lotes en proceso" valor={formatCantidad(enProceso)} />
      <StatCard titulo="Producido hoy" valor={`${formatCantidad(producidoHoy)} unid.`} />
      <StatCard
        titulo="Merma del mes"
        valor={`${formatCantidad(mermasDelMes)} ${mermasDelMes === 1 ? 'registro' : 'registros'}`}
      />
    </div>
  )
}
