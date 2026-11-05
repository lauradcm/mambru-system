import { motion, useReducedMotion } from 'motion/react'
import { Outlet, useLocation } from 'react-router'
import { LoginArt } from '@/assets/LoginArt'
import logo from '@/assets/logo-mambru.png'
import { slideUp, variantesSegunMovimiento } from '@/shared/lib/motion'

/** Pantallas de acceso: arte 50/50 en escritorio; en < 1024 px, franja de mosaico arriba. */
export function AuthLayout() {
  const { pathname } = useLocation()
  const reducir = useReducedMotion()

  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-2">
      <div aria-hidden className="relative hidden overflow-hidden lg:block">
        <LoginArt className="absolute inset-0 size-full" />
      </div>
      <div aria-hidden className="h-24 overflow-hidden lg:hidden">
        <LoginArt className="size-full" soloMosaico />
      </div>

      <main className="flex min-h-[calc(100dvh-6rem)] flex-col items-center px-6 py-10 lg:min-h-dvh">
        <motion.div
          key={pathname}
          variants={variantesSegunMovimiento(slideUp, reducir)}
          initial="oculto"
          animate="visible"
          className="my-auto flex w-full max-w-90 flex-col items-center"
        >
          <img src={logo} alt="Mambrú" className="mb-8 w-30" />
          <Outlet />
        </motion.div>

        <footer className="mt-10 text-center text-[13px]">
          <p className="font-medium">Creado por Backup Studio</p>
          <p>
            <a href="#terminos" className="text-mosaic-yellow hover:underline">
              Términos y Servicios
            </a>{' '}
            y{' '}
            <a href="#privacidad" className="text-mosaic-yellow hover:underline">
              Política de Privacidad
            </a>
          </p>
        </footer>
      </main>
    </div>
  )
}
