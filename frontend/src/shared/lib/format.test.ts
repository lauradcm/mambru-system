import { describe, expect, it } from 'vitest'
import { formatFecha, formatSoles } from '@/shared/lib/format'

const NBSP = ' '

describe('formatSoles', () => {
  it('formatea con símbolo, miles y dos decimales', () => {
    expect(formatSoles(1250)).toBe(`S/${NBSP}1,250.00`)
    expect(formatSoles('19.9')).toBe(`S/${NBSP}19.90`)
    expect(formatSoles(0)).toBe(`S/${NBSP}0.00`)
  })
})

describe('formatFecha', () => {
  it('formatea una fecha sin hora sin correrla de día', () => {
    expect(formatFecha('2026-03-05')).toBe('05/03/2026')
  })

  it('convierte instantes a la hora de Lima (UTC-5)', () => {
    expect(formatFecha('2026-03-06T03:00:00Z')).toBe('05/03/2026')
    expect(formatFecha(new Date('2026-12-31T15:00:00Z'))).toBe('31/12/2026')
  })
})
