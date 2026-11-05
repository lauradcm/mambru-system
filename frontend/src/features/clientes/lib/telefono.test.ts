import { describe, expect, it } from 'vitest'
import { formatTelefono, normalizarTelefono } from './telefono'

describe('teléfono peruano', () => {
  it.each([
    ['987654321', '+51987654321'],
    ['987 654 321', '+51987654321'],
    ['+51 987-654-321', '+51987654321'],
    ['51987654321', '+51987654321'],
  ])('%s se guarda como %s', (entrada, guardado) => {
    expect(normalizarTelefono(entrada)).toBe(guardado)
  })

  it.each(['12345678', '887654321', '+1 987654321', '98765432a', '+5198765432'])(
    '%s no es válido',
    (entrada) => {
      expect(normalizarTelefono(entrada)).toBeUndefined()
    },
  )

  it('vacío es "sin teléfono"', () => {
    expect(normalizarTelefono('  ')).toBeNull()
  })

  it('se muestra agrupado', () => {
    expect(formatTelefono('+51987654321')).toBe('+51 987 654 321')
  })
})
