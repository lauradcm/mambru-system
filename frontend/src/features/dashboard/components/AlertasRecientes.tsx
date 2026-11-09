import { Bell, Palette } from 'lucide-react'
import type { DashboardAdmin } from '@/features/dashboard/types/dashboard.types'
import { formatFechaHora } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui'

export function AlertasRecientes({ alertas }: { alertas: DashboardAdmin['alertas'] }) {
  if (alertas.length === 0) return <EmptyState title="Sin alertas pendientes" />
  return (
    <ul className="flex flex-col gap-3">
      {alertas.map((a) => {
        const Icono = a.tipo === 'RENOVACION_DISENO' ? Palette : Bell
        return (
          <li key={a.id} className="flex gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-warning-soft text-warning-text">
              <Icono size={16} aria-hidden />
            </span>
            <div className="flex flex-col">
              <p className="text-[15px]">{a.mensaje}</p>
              <p className="text-[13px] text-muted">{formatFechaHora(a.creado_en)}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
