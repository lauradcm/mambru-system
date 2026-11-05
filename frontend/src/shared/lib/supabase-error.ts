type Mensajes = Partial<Record<'23505' | '23503', string>>

/** Traduce errores de PostgREST al español; nunca se muestra el texto en inglés de Supabase. */
export function errorSupabase(
  error: { code?: string },
  accion: string,
  mensajes?: Mensajes,
): Error {
  if (error.code === '23505')
    return new Error(mensajes?.['23505'] ?? 'Ya existe un registro con ese código.')
  if (error.code === '42501') return new Error('No tienes permiso para esta acción.')
  if (error.code === '23503')
    return new Error(mensajes?.['23503'] ?? 'Este registro se usa en otros registros.')
  return new Error(`No se pudo ${accion}.`)
}
