import type { Indicador } from '@/features/dashboard/types/dashboard.types'
import { useConteo } from '@/shared/hooks/useConteo'
import { formatSoles } from '@/shared/lib/format'
import { StatCard } from '@/shared/ui'

const PERIODO: Record<string, string> = {
  ventas_mes: 'vs. mes anterior',
  pedidos_hoy: 'vs. ayer',
}

/** KPI con conteo al cargar; el texto final es exacto aunque el conteo use decimales. */
export function KpiCard({ indicador: i }: { indicador: Indicador }) {
  const valor = useConteo(i.valor)
  const texto =
    i.formato === 'soles' ? formatSoles(valor) : Math.round(valor).toLocaleString('es-PE')
  return (
    <StatCard
      titulo={i.titulo}
      valor={texto}
      variacion={i.variacion ?? undefined}
      periodo={PERIODO[i.id]}
      subirEsBueno={i.sube_es_bueno}
      serie={i.serie}
    />
  )
}
