import { isAuthError } from '@supabase/supabase-js'

/** BR-003: el login fallido nunca dice si falló el correo o la contraseña. */
export const MENSAJE_LOGIN_FALLIDO = 'Correo o contraseña incorrectos'
const SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa tu conexión.'

const MENSAJES: Record<string, string> = {
  user_already_exists: 'Ya existe una cuenta con ese correo.',
  email_exists: 'Ya existe una cuenta con ese correo.',
  weak_password: 'La contraseña no cumple los requisitos.',
  same_password: 'La nueva contraseña debe ser distinta de la actual.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Espera unos minutos.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  signup_disabled: 'El registro de cuentas está deshabilitado.',
  session_not_found: 'El enlace venció o ya se usó. Solicita uno nuevo.',
  session_expired: 'El enlace venció o ya se usó. Solicita uno nuevo.',
  otp_expired: 'El enlace venció o ya se usó. Solicita uno nuevo.',
  email_address_invalid: 'Ingresa un correo válido.',
}

function esErrorDeRed(error: unknown): boolean {
  return (
    (isAuthError(error) && (error.status === 0 || error.name === 'AuthRetryableFetchError')) ||
    error instanceof TypeError
  )
}

/** Traduce cualquier error de Supabase Auth a un mensaje en español. */
export function traducirErrorAuth(error: unknown): Error {
  if (esErrorDeRed(error)) return new Error(SIN_CONEXION)
  const codigo = isAuthError(error) ? error.code : undefined
  return new Error((codigo && MENSAJES[codigo]) || 'Ocurrió un error. Inténtalo de nuevo.')
}

export function traducirErrorLogin(error: unknown): Error {
  return esErrorDeRed(error) ? new Error(SIN_CONEXION) : new Error(MENSAJE_LOGIN_FALLIDO)
}
