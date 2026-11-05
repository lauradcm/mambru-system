import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useId } from 'react'
import { DURACION, EASE_OUT_SOFT } from '@/shared/lib/motion'

interface DrawerProps {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  children: ReactNode
}

/** Panel lateral derecho (modal). Se cierra con Escape o tocando el fondo. */
export function Drawer({ abierto, onCerrar, titulo, children }: DrawerProps) {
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
        <div className="fixed inset-0 z-40">
          <motion.button
            type="button"
            aria-label="Cerrar panel"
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
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-surface shadow-pop"
            initial={reducir ? { opacity: 0 } : { x: '100%' }}
            animate={reducir ? { opacity: 1 } : { x: 0 }}
            exit={reducir ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: DURACION.lenta, ease: EASE_OUT_SOFT }}
          >
            <header className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 id={idTitulo} className="text-base font-semibold">
                {titulo}
              </h2>
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar"
                className="grid size-11 place-items-center rounded-pill hover:bg-bg"
              >
                <X size={18} aria-hidden />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
