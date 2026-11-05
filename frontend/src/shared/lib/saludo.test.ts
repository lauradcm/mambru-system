import { describe, expect, it } from 'vitest'
import { saludoSegunHora } from '@/shared/lib/saludo'

describe('saludoSegunHora (hora de Lima, UTC-5)', () => {
  it('saluda según la franja horaria', () => {
    expect(saludoSegunHora(new Date('2026-03-05T13:00:00Z'))).toBe('Buenos días') // 08:00
    expect(saludoSegunHora(new Date('2026-03-05T20:00:00Z'))).toBe('Buenas tardes') // 15:00
    expect(saludoSegunHora(new Date('2026-03-06T02:00:00Z'))).toBe('Buenas noches') // 21:00
    expect(saludoSegunHora(new Date('2026-03-05T08:00:00Z'))).toBe('Buenas noches') // 03:00
  })
})
