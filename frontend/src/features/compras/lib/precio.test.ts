import { describe, expect, it } from 'vitest'
import { formatPrecioUnitario, previewPrecioUnitario } from './precio'

describe('BR-006: vista previa del precio unitario', () => {
  it('S/ 45.00 por millar → S/ 0.0450 por unidad', () => {
    expect(previewPrecioUnitario('45.00')).toBe(0.045)
    expect(formatPrecioUnitario(0.045)).toMatch(/S\/\s0\.0450$/)
  })

  it('acepta coma decimal y redondea a 4 decimales', () => {
    expect(previewPrecioUnitario('12,345')).toBe(0.0123)
  })

  it('sin precio válido no hay vista previa', () => {
    expect(previewPrecioUnitario('')).toBeNull()
    expect(previewPrecioUnitario('abc')).toBeNull()
    expect(previewPrecioUnitario('0')).toBeNull()
  })
})
