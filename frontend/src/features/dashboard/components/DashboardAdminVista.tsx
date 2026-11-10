import { motion, useReducedMotion } from 'motion/react'
import { AlertasRecientes } from '@/features/dashboard/components/AlertasRecientes'
import { IngresosChart } from '@/features/dashboard/components/IngresosChart'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { PedidosRecientes } from '@/features/dashboard/components/PedidosRecientes'
import { ProduccionMeta } from '@/features/dashboard/components/ProduccionMeta'
import type { DashboardAdmin } from '@/features/dashboard/types/dashboard.types'
import { slideUp, stagger, variantesSegunMovimiento } from '@/shared/lib/motion'
import { Card } from '@/shared/ui'

/** Fila de 4 KPI, gráfico principal (8 col) + lateral (4 col) y tablas (05-design-system). */
export function DashboardAdminVista({ datos }: { datos: DashboardAdmin }) {
  const reducir = useReducedMotion()
  const tarjeta = variantesSegunMovimiento(slideUp, reducir)
  return (
    <motion.div
      variants={stagger}
      initial="oculto"
      animate="visible"
      className="grid gap-4 lg:grid-cols-12"
    >
      {datos.indicadores.map((i) => (
        <motion.div key={i.id} variants={tarjeta} className="sm:col-span-1 lg:col-span-3">
          <KpiCard indicador={i} />
        </motion.div>
      ))}
      <motion.div variants={tarjeta} className="lg:col-span-8">
        <Card tint className="h-full">
          <IngresosChart datos={datos.ingresos_mensuales} />
        </Card>
      </motion.div>
      <motion.div variants={tarjeta} className="lg:col-span-4">
        <Card title="Producción vs. meta del mes" className="h-full">
          <ProduccionMeta avance={datos.produccion_vs_meta} />
        </Card>
      </motion.div>
      <motion.div variants={tarjeta} className="lg:col-span-8">
        <Card title="Pedidos recientes" className="h-full">
          <PedidosRecientes pedidos={datos.pedidos_recientes} />
        </Card>
      </motion.div>
      <motion.div variants={tarjeta} className="lg:col-span-4">
        <Card title="Alertas" className="h-full">
          <AlertasRecientes alertas={datos.alertas} />
        </Card>
      </motion.div>
    </motion.div>
  )
}
