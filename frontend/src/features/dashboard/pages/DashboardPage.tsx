import { motion, useReducedMotion } from 'motion/react'
import { useIndicadores } from '@/features/dashboard/hooks/useIndicadores'
import type { Indicador } from '@/features/dashboard/types/dashboard.types'
import { formatSoles } from '@/shared/lib/format'
import { slideUp, stagger, variantesSegunMovimiento } from '@/shared/lib/motion'
import { Badge, PageHeader, Skeleton, StatCard } from '@/shared/ui'

const formatear = (i: Indicador) =>
  i.formato === 'soles' ? formatSoles(i.valor) : i.valor.toLocaleString('es-PE')

export function DashboardPage() {
  const { data, isPending } = useIndicadores()
  const reducir = useReducedMotion()
  const tarjeta = variantesSegunMovimiento(slideUp, reducir)

  return (
    <>
      <PageHeader
        title="Inicio"
        subtitle="Resumen del día"
        actions={data?.esEjemplo && <Badge tone="info">Datos de ejemplo</Badge>}
      />
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-40 rounded-card" />
          ))}
        </div>
      ) : (
        // Entrada escalonada (40 ms) una sola vez por montaje (skill motion).
        <motion.div
          variants={stagger}
          initial="oculto"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {data?.indicadores.map((i) => (
            <motion.div key={i.id} variants={tarjeta}>
              <StatCard
                titulo={i.titulo}
                valor={formatear(i)}
                variacion={i.variacion}
                subirEsBueno={i.subirEsBueno}
                serie={i.serie}
                extra={data.esEjemplo && <Badge>Ejemplo</Badge>}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </>
  )
}
