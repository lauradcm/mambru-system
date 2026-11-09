import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import type { DashboardTrabajador } from '@/features/dashboard/types/dashboard.types'
import { ESTADO_COMANDA } from '@/features/pedidos'
import { useConteo } from '@/shared/hooks/useConteo'
import { formatFecha } from '@/shared/lib/format'
import { slideUp, stagger, variantesSegunMovimiento } from '@/shared/lib/motion'
import { Badge, Card, EmptyState } from '@/shared/ui'

// Adónde lleva cada tarea: una tarea, una pantalla (vistas del Trabajador).
const DESTINO: Record<string, string> = {
  por_alistar: '/comandas',
  en_alistamiento: '/comandas',
  listas: '/comandas',
  requieren_produccion: '/produccion',
  lotes_en_proceso: '/produccion',
  recepciones: '/recepcion',
  whatsapp: '/pedidos',
}

function TareaCard({ tarea }: { tarea: DashboardTrabajador['tareas'][number] }) {
  const n = Math.round(useConteo(tarea.cantidad))
  return (
    <Link
      to={DESTINO[tarea.id] ?? '/'}
      className="flex min-h-24 flex-col justify-between gap-2 rounded-card bg-surface p-5 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
    >
      <span className="text-base font-medium">{tarea.titulo}</span>
      <span className="text-[32px] leading-10 font-semibold tabular-nums">{n}</span>
    </Link>
  )
}

/** CUS-19 del Trabajador: tareas del día y entregas de hoy, sin montos (BR-004). */
export function DashboardTrabajadorVista({ datos }: { datos: DashboardTrabajador }) {
  const reducir = useReducedMotion()
  const tarjeta = variantesSegunMovimiento(slideUp, reducir)
  return (
    <div className="flex flex-col gap-6">
      <motion.ul
        variants={stagger}
        initial="oculto"
        animate="visible"
        aria-label="Tareas del día"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {datos.tareas.map((t) => (
          <motion.li key={t.id} variants={tarjeta}>
            <TareaCard tarea={t} />
          </motion.li>
        ))}
      </motion.ul>
      <Card title="Entregas de hoy">
        {datos.entregas_hoy.length === 0 ? (
          <EmptyState title="No hay entregas para hoy" />
        ) : (
          <ul className="flex flex-col">
            {datos.entregas_hoy.map((e) => {
              const estado = e.estado_comanda ? ESTADO_COMANDA[e.estado_comanda] : null
              return (
                <li key={e.pedido_id} className="border-b border-border last:border-b-0">
                  <Link
                    to={`/pedidos/${e.pedido_id}`}
                    className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-3 text-base"
                  >
                    <span className="flex flex-col">
                      <span className="font-semibold">{e.codigo}</span>
                      <span className="text-muted">{e.cliente ?? 'Sin cliente'}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-[13px] text-muted">
                        {e.tipo_entrega === 'INMEDIATA'
                          ? 'Inmediata'
                          : formatFecha(e.fecha_entrega ?? '')}
                      </span>
                      {estado && <Badge tone={estado.tono}>{estado.etiqueta}</Badge>}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
