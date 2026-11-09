import { etiquetaMes } from '@/features/reportes/lib/periodos'
import type { Demanda } from '@/features/reportes/types/reportes.types'

export interface PuntoGrafico {
  mes: string
  etiqueta: string
  real: number | null
  estimado: number | null
}

/** Une histórico y estimado por mes; el mes en curso solo tiene estimado (BR-031). */
export function serieDemanda(d: Demanda): PuntoGrafico[] {
  const meses = new Map<string, PuntoGrafico>()
  const punto = (mes: string) => {
    const p = meses.get(mes) ?? { mes, etiqueta: etiquetaMes(mes), real: null, estimado: null }
    meses.set(mes, p)
    return p
  }
  for (const h of d.historico) punto(h.mes).real = h.venta
  for (const e of d.estimado) punto(e.mes).estimado = e.venta
  return [...meses.values()].sort((a, b) => a.mes.localeCompare(b.mes))
}

/** La estimación del mes en curso: el último punto del estimado. */
export function estimadoDelMes(d: Demanda) {
  return d.estimado.at(-1) ?? null
}
