import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useState } from 'react'
import { Outlet } from 'react-router'
import type { Seccion } from '@/shared/config/navigation'
import { Header } from '@/shared/layout/Header'
import { Sidebar } from '@/shared/layout/Sidebar'
import { DURACION, EASE_OUT_SOFT } from '@/shared/lib/motion'

interface AppShellProps {
  secciones: Seccion[]
  nombre: string
  correo: string
  onSalir: () => void
  notificaciones?: ReactNode
}

/** Barra lateral fija en ≥ 1024 px y cajón en pantallas menores. */
export function AppShell({ secciones, nombre, correo, onSalir, notificaciones }: AppShellProps) {
  const [abierto, setAbierto] = useState(false)
  const reducir = useReducedMotion()
  const cerrar = () => setAbierto(false)
  const transicion = { duration: DURACION.lenta, ease: EASE_OUT_SOFT }

  return (
    <div className="min-h-dvh bg-bg lg:pl-60 print:bg-surface print:pl-0">
      <aside className="fixed inset-y-0 left-0 hidden lg:block print:hidden">
        <Sidebar secciones={secciones} onSalir={onSalir} />
      </aside>

      <AnimatePresence>
        {abierto && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.button
              type="button"
              aria-label="Cerrar menú"
              onClick={cerrar}
              className="absolute inset-0 bg-text/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 shadow-pop"
              initial={reducir ? { opacity: 0 } : { x: '-100%' }}
              animate={reducir ? { opacity: 1 } : { x: 0 }}
              exit={reducir ? { opacity: 0 } : { x: '-100%' }}
              transition={transicion}
            >
              <Sidebar secciones={secciones} onSalir={onSalir} onNavegar={cerrar} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-360 px-4 py-6 md:px-8 print:p-0">
        <Header
          nombre={nombre}
          correo={correo}
          onAbrirMenu={() => setAbierto(true)}
          notificaciones={notificaciones}
        />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
