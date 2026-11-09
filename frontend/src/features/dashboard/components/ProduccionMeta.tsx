import type { AvanceMeta } from '@/features/dashboard/types/dashboard.types'
import { formatCantidad } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui'

/** BR-019: avance del mes frente a la meta mensual, por producto. */
export function ProduccionMeta({ avance }: { avance: AvanceMeta[] }) {
  const conMeta = avance.filter((a) => a.meta !== null)
  if (conMeta.length === 0)
    return <EmptyState title="Sin metas mensuales" description="Defínelas en Producción → Metas." />
  return (
    <ul className="flex flex-col gap-4">
      {conMeta.map((a) => {
        const pct = Math.min(Number(a.porcentaje ?? 0), 100)
        return (
          <li key={a.producto_id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-[13px]">
              <span className="truncate font-medium">{a.nombre}</span>
              <span className="shrink-0 tabular-nums">{a.porcentaje ?? 0}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${a.nombre}: ${formatCantidad(a.producido)} de ${formatCantidad(a.meta ?? 0)}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              className="h-2 overflow-hidden rounded-pill bg-primary-soft"
            >
              {/* La barra crece con transform, no con width (skill motion). */}
              <div
                className="h-full origin-left rounded-pill bg-primary"
                style={{ transform: `scaleX(${pct / 100})` }}
              />
            </div>
            <span className="text-[13px] text-muted tabular-nums">
              {formatCantidad(a.producido)} de {formatCantidad(a.meta ?? 0)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
