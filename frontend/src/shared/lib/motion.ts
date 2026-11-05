import type { Transition, Variants } from 'motion/react'

// Mismos valores que tokens.css (--ease-out-soft, --duration-*), en segundos para Motion.
export const EASE_OUT_SOFT = [0.2, 0.8, 0.2, 1] as const
export const DURACION = { rapida: 0.12, base: 0.2, lenta: 0.32 } as const

export const transicionBase: Transition = { duration: DURACION.base, ease: EASE_OUT_SOFT }

export const fadeIn: Variants = {
  oculto: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURACION.rapida } },
}

export const slideUp: Variants = {
  oculto: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: transicionBase },
}

/** Contenedor que escalona a sus hijos 40 ms (entrada de tarjetas del dashboard). */
export const stagger: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.04 } },
}

/** Con prefers-reduced-motion, el movimiento se reemplaza por un fundido. */
export function variantesSegunMovimiento(variantes: Variants, reducir: boolean | null): Variants {
  return reducir ? fadeIn : variantes
}
