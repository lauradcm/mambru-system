import { describe, expect, it } from 'vitest'
import { REQUISITOS_CONTRASENA, registroSchema } from '@/features/auth/types/auth.schemas'

const base = { nombre: 'Ana', correo: 'ana@mambru.test', confirmacion: '' }

function valida(contrasena: string, confirmacion = contrasena) {
  return registroSchema.safeParse({ ...base, contrasena, confirmacion }).success
}

describe('contraseña del registro', () => {
  it('exige 8+ caracteres, una letra y un número', () => {
    expect(valida('Mambru2026!')).toBe(true)
    expect(valida('abc1')).toBe(false)
    expect(valida('solamenteletras')).toBe(false)
    expect(valida('12345678')).toBe(false)
  })

  it('exige que la confirmación coincida', () => {
    expect(valida('Mambru2026!', 'Mambru2027!')).toBe(false)
  })

  it('marca cada requisito por separado', () => {
    const cumplidos = (v: string) =>
      REQUISITOS_CONTRASENA.filter((r) => r.cumple(v)).map((r) => r.id)
    expect(cumplidos('ab')).toEqual(['letra'])
    expect(cumplidos('abcdefg1')).toEqual(['largo', 'letra', 'numero'])
  })
})
