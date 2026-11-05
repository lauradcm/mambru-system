import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { type TipoToast, useToastStore } from '@/shared/hooks/useToast'
import { cn } from '@/shared/lib/cn'
import { fadeIn } from '@/shared/lib/motion'

const estilos: Record<TipoToast, string> = {
  success: 'bg-success-soft text-success-text',
  danger: 'bg-danger-soft text-danger-text',
  info: 'bg-info-soft text-info-text',
}
const iconos = { success: CircleCheck, danger: CircleAlert, info: Info }

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const cerrar = useToastStore((s) => s.cerrar)
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 print:hidden"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icono = iconos[t.tipo]
          return (
            <motion.div
              key={t.id}
              role={t.tipo === 'danger' ? 'alert' : 'status'}
              variants={fadeIn}
              initial="oculto"
              animate="visible"
              exit="oculto"
              className={cn(
                'pointer-events-auto flex max-w-sm items-center gap-3 rounded-control px-4 py-3 shadow-pop',
                estilos[t.tipo],
              )}
            >
              <Icono size={18} aria-hidden />
              <p className="flex-1 text-[15px]">{t.mensaje}</p>
              <button type="button" onClick={() => cerrar(t.id)} aria-label="Cerrar aviso">
                <X size={16} aria-hidden />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
