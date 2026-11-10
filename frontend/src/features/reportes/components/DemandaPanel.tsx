import { useId, useState } from 'react'
import { useProductos } from '@/features/inventario'
import { DemandaChart } from '@/features/reportes/components/DemandaChart'
import { DemandaTabla } from '@/features/reportes/components/DemandaTabla'
import { useDemanda } from '@/features/reportes/hooks/useReportes'
import { estimadoDelMes, serieDemanda } from '@/features/reportes/lib/demanda'
import { etiquetaMes } from '@/features/reportes/lib/periodos'
import { formatCantidad } from '@/shared/lib/format'
import { Card, EmptyState, Field, Select, Skeleton, StatCard } from '@/shared/ui'

/** CUS-33, BR-031: demanda estimada de un producto frente a lo vendido y la meta. */
export function DemandaPanel() {
  const id = useId()
  const productos = useProductos()
  const [elegido, setElegido] = useState<string>()
  const productoId = elegido ?? productos.data?.[0]?.id
  const demanda = useDemanda(productoId)
  const d = demanda.data
  const estimado = d ? estimadoDelMes(d) : null

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-md">
        <Field label="Producto" htmlFor={id}>
          <Select
            id={id}
            value={productoId ?? ''}
            onChange={(e) => setElegido(e.target.value)}
            disabled={!productos.data}
          >
            {productos.data?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {demanda.isError && (
        <p role="alert" className="text-danger-text">
          {demanda.error.message}
        </p>
      )}
      {!d ? (
        <Skeleton className="h-96 rounded-card" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              titulo={`Demanda estimada · ${estimado ? etiquetaMes(estimado.mes) : ''}`}
              valor={estimado ? `${formatCantidad(estimado.venta)} u.` : '—'}
            />
            <StatCard
              titulo="Meta mensual"
              valor={d.meta === null ? 'Sin meta' : `${formatCantidad(d.meta)} u.`}
            />
          </div>
          <Card tint title={`Ventas y demanda de ${d.producto}`}>
            {d.historico.every((h) => h.venta === 0) ? (
              <EmptyState
                title="Sin ventas en los últimos 12 meses"
                description="Importa el histórico de ventas para estimar la demanda de este producto."
              />
            ) : (
              <>
                <DemandaChart datos={serieDemanda(d)} meta={d.meta} />
                <DemandaTabla datos={serieDemanda(d)} />
              </>
            )}
          </Card>
          <p className="text-[13px] text-muted">
            La estimación es el promedio de las unidades vendidas en los 3 meses completos
            anteriores (los meses sin ventas cuentan como 0).
          </p>
        </>
      )}
    </div>
  )
}
