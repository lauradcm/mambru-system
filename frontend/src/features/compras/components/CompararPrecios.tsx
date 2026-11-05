import { TrendingDown } from 'lucide-react'
import { HistorialPrecioChart } from '@/features/compras/components/HistorialPrecioChart'
import { historialPrecio, ultimasPorProveedor } from '@/features/compras/lib/comparar'
import { formatPrecioUnitario } from '@/features/compras/lib/precio'
import type { Cotizacion, MaterialRef } from '@/features/compras/types/compras.types'
import { formatFecha } from '@/shared/lib/format'
import { Badge, EmptyState } from '@/shared/ui'

interface CompararPreciosProps {
  cotizaciones: Cotizacion[]
  material: MaterialRef
}

/** CUS-06: última cotización de cada proveedor, de la más barata a la más cara, y su historial. */
export function CompararPrecios({ cotizaciones, material }: CompararPreciosProps) {
  const ranking = ultimasPorProveedor(cotizaciones, material.id)
  const { series, puntos } = historialPrecio(cotizaciones, material.id)
  if (ranking.length === 0) {
    return (
      <EmptyState icon={<TrendingDown size={20} />} title="Sin cotizaciones de este material" />
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <ol
        aria-label={`Precios de ${material.nombre}`}
        className="flex flex-col gap-2 lg:col-span-5"
      >
        {ranking.map((c, i) => (
          <li
            key={c.id}
            className="flex items-center justify-between gap-3 rounded-control border border-border px-4 py-3"
          >
            <div>
              <p className="font-medium">
                {i + 1}. {c.proveedor.razon_social}
              </p>
              <p className="text-[13px] text-muted">Cotizado el {formatFecha(c.fecha)}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-semibold tabular-nums">
                {formatPrecioUnitario(c.precio_unitario)}
              </span>
              {i === 0 && <Badge tone="success">Mejor precio</Badge>}
            </div>
          </li>
        ))}
      </ol>
      <div className="rounded-card bg-surface-tint p-4 lg:col-span-7">
        <HistorialPrecioChart series={series} puntos={puntos} unidad={material.unidad} />
      </div>
    </div>
  )
}
