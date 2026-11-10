import type { FiltrosReporte } from '@/features/reportes/types/reportes.types'

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** Mes en curso hasta hoy (aaaa-mm-dd de Lima), como el valor por defecto del backend. */
export function mesEnCurso(hoy: string): FiltrosReporte {
  return { desde: `${hoy.slice(0, 8)}01`, hasta: hoy }
}

/** `2026-03` → `mar 2026`. */
export function etiquetaMes(mes: string): string {
  const [anio, m] = mes.split('-')
  return `${MESES[Number(m) - 1]} ${anio}`
}

/** Error de fechas antes de pedir el reporte, o `null` si se puede consultar. */
export function errorDeFiltros(f: FiltrosReporte): string | null {
  if (!f.desde || !f.hasta) return 'Elige las dos fechas del periodo.'
  if (f.desde > f.hasta) return 'La fecha inicial no puede ser posterior a la final.'
  const comparar = [f.compararDesde, f.compararHasta].filter(Boolean).length
  if (comparar === 1) return 'Elige las dos fechas del periodo de comparación.'
  if (comparar === 2 && (f.compararDesde ?? '') > (f.compararHasta ?? ''))
    return 'El periodo de comparación tiene las fechas al revés.'
  return null
}
