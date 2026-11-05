export interface Diferencia {
  /** Cantidad elaborada válida (≥ 0) o `null` si el campo no es un número. */
  elaborada: number | null
  /** Planificado − elaborado: positivo si faltó, negativo si sobró. */
  diferencia: number | null
  /** BR-016: si se elaboró menos de lo planificado, la causa es obligatoria. */
  pideCausa: boolean
}

export function calcularDiferencia(planificada: number, texto: string): Diferencia {
  const limpio = texto.trim().replace(',', '.')
  const n = limpio === '' ? Number.NaN : Number(limpio)
  if (!Number.isFinite(n) || n < 0) return { elaborada: null, diferencia: null, pideCausa: false }
  const diferencia = Math.round((planificada - n) * 1000) / 1000
  return { elaborada: n, diferencia, pideCausa: diferencia > 0 }
}
