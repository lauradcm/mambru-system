import { Bell, CheckCheck, TriangleAlert } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useAlertasNoLeidas, useMarcarAlertasLeidas } from '@/features/inventario/hooks/useAlertas'
import { formatFechaHora } from '@/shared/lib/format'
import { fadeIn } from '@/shared/lib/motion'
import { Button } from '@/shared/ui'

/** BR-012: alertas no leídas con contador; el usuario las marca como leídas. */
export function CampanaAlertas() {
  const alertas = useAlertasNoLeidas()
  const marcar = useMarcarAlertasLeidas()
  const [abierta, setAbierta] = useState(false)
  const contenedor = useRef<HTMLDivElement>(null)
  const idPanel = useId()
  const total = alertas.data?.length ?? 0

  useEffect(() => {
    if (!abierta) return
    const alPresionar = (e: KeyboardEvent) => e.key === 'Escape' && setAbierta(false)
    const alTocar = (e: PointerEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierta(false)
    }
    window.addEventListener('keydown', alPresionar)
    window.addEventListener('pointerdown', alTocar)
    return () => {
      window.removeEventListener('keydown', alPresionar)
      window.removeEventListener('pointerdown', alTocar)
    }
  }, [abierta])

  return (
    <div ref={contenedor} className="relative">
      <button
        type="button"
        aria-label={total > 0 ? `Notificaciones: ${total} sin leer` : 'Notificaciones'}
        aria-expanded={abierta}
        aria-controls={idPanel}
        onClick={() => setAbierta((a) => !a)}
        className="relative grid size-12 place-items-center rounded-pill bg-surface"
      >
        <Bell size={18} aria-hidden />
        {total > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-pill bg-danger px-1 text-[11px] font-semibold text-on-primary"
          >
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>
      <AnimatePresence>
        {abierta && (
          <motion.div
            id={idPanel}
            role="region"
            aria-label="Alertas"
            variants={fadeIn}
            initial="oculto"
            animate="visible"
            exit="oculto"
            className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-card bg-surface shadow-pop"
          >
            <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <h2 className="font-semibold">Alertas</h2>
              {total > 1 && (
                <Button
                  variant="ghost"
                  loading={marcar.isPending}
                  onClick={() => marcar.mutate(alertas.data?.map((a) => a.id) ?? [])}
                >
                  <CheckCheck size={16} aria-hidden /> Marcar todas
                </Button>
              )}
            </header>
            {alertas.error ? (
              <p role="alert" className="px-4 py-6 text-center text-danger-text">
                {alertas.error.message}
              </p>
            ) : alertas.isPending ? (
              <p className="px-4 py-6 text-center text-muted">Cargando…</p>
            ) : total === 0 ? (
              <p className="px-4 py-6 text-center text-muted">No tienes alertas pendientes.</p>
            ) : (
              <ul className="max-h-96 overflow-y-auto">
                {alertas.data.map((a) => (
                  <li
                    key={a.id}
                    className="flex gap-3 border-b border-border px-4 py-3 last:border-b-0"
                  >
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-pill bg-warning-soft text-warning-text"
                    >
                      <TriangleAlert size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px]">{a.mensaje}</p>
                      <p className="text-[13px] text-muted">{formatFechaHora(a.creado_en)}</p>
                      <button
                        type="button"
                        onClick={() => marcar.mutate([a.id])}
                        disabled={marcar.isPending}
                        className="mt-1 min-h-11 text-[13px] font-semibold underline-offset-4 hover:underline"
                      >
                        Marcar como leída
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
