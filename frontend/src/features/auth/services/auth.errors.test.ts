import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import {
  MENSAJE_LOGIN_FALLIDO,
  traducirErrorAuth,
  traducirErrorLogin,
} from '@/features/auth/services/auth.errors'

describe('traducción de errores de Supabase Auth', () => {
  it('BR-003: cualquier fallo de login da el mismo mensaje genérico', () => {
    const credenciales = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')
    const sinConfirmar = new AuthApiError('Email not confirmed', 400, 'email_not_confirmed')
    expect(traducirErrorLogin(credenciales).message).toBe(MENSAJE_LOGIN_FALLIDO)
    expect(traducirErrorLogin(sinConfirmar).message).toBe(MENSAJE_LOGIN_FALLIDO)
  })

  it('distingue la falta de conexión', () => {
    const red = new AuthRetryableFetchError('Failed to fetch', 0)
    expect(traducirErrorLogin(red).message).toMatch(/conectar/)
  })

  it('nunca devuelve el texto en inglés de Supabase', () => {
    const existe = new AuthApiError('User already registered', 422, 'user_already_exists')
    const raro = new AuthApiError('Something odd', 500, 'unexpected_failure')
    expect(traducirErrorAuth(existe).message).toBe('Ya existe una cuenta con ese correo.')
    expect(traducirErrorAuth(raro).message).toBe('Ocurrió un error. Inténtalo de nuevo.')
  })
})
