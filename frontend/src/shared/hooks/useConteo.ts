import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { EASE_OUT_SOFT } from '@/shared/lib/motion'

/** Conteo de un KPI al cargar (skill motion): de 0 al valor en 600 ms, una vez por valor.
 * Con prefers-reduced-motion muestra el valor final de inmediato. */
export function useConteo(valor: number): number {
  const reducir = useReducedMotion()
  const [mostrado, setMostrado] = useState(reducir ? valor : 0)
  useEffect(() => {
    if (reducir) {
      setMostrado(valor)
      return
    }
    const control = animate(0, valor, {
      duration: 0.6,
      ease: EASE_OUT_SOFT,
      onUpdate: setMostrado,
    })
    return () => control.stop()
  }, [valor, reducir])
  return mostrado
}
