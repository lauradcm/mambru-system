const unitario = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
})

/** Precio unitario con 4 decimales (`numeric(12,4)`): `0.045` → `S/ 0.0450`. */
export function formatPrecioUnitario(valor: number | string): string {
  return unitario.format(Number(valor))
}

/**
 * BR-006, solo como vista previa: precio por millar ÷ 1000, redondeado a 4 decimales como la
 * columna generada. El valor guardado lo calcula la base. `null` si el texto no es un número > 0.
 */
export function previewPrecioUnitario(millar: string | number): number | null {
  const n = typeof millar === 'number' ? millar : Number(millar.trim().replace(',', '.'))
  if (!Number.isFinite(n) || n <= 0 || (typeof millar === 'string' && millar.trim() === '')) {
    return null
  }
  return Math.round((n / 1000) * 10_000) / 10_000
}
