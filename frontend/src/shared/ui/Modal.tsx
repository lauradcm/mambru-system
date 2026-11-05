import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useId } from 'react'
import { DURACION, EASE_OUT_SOFT } from '@/shared/lib/motion'

interface ModalProps {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  descripcion?: string
  children: ReactNode
}

/** Diálogo centrado; en celular ocupa el ancho y sube desde abajo. Escape o el fondo lo cierran. */
export function Modal({ abierto, onCerrar, titulo, descripcion, children }: ModalProps) {
  const reducir = useReducedMotion()
  const idTitulo = useId()

  useEffect(() => {
    if (!abierto) return
    const alPresionar = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, onCerrar])

  return (
    <AnimatePresence>
      {abierto && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4">
          <motion.button
            type="button"
            aria-label="Cerrar diálogo"
            onClick={onCerrar}
            className="absolute inset-0 bg-text/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={idTitulo}
            className="relative flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-card bg-surface shadow-pop sm:rounded-card"
            initial={reducir ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={reducir ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reducir ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: DURACION.lenta, ease: EASE_OUT_SOFT }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
              <div>
                <h2 id={idTitulo} className="text-lg font-semibold">
                  {titulo}
                </h2>
                {descripcion && <p className="text-[13px] text-muted">{descripcion}</p>}
              </div>
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar"
                className="grid size-12 shrink-0 place-items-center rounded-pill hover:bg-bg"
              >
                <X size={18} aria-hidden />
              </button>
            </header>
            <div className="overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
