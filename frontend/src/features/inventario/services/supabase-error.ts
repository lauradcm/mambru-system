/** Traduce errores de PostgREST al español; nunca se muestra el texto en inglés de Supabase. */
export function errorCatalogo(error: { code?: string }, accion: string): Error {
  if (error.code === '23505') return new Error('Ya existe un registro con ese código.')
  if (error.code === '42501') return new Error('No tienes permiso para esta acción.')
  if (error.code === '23503') return new Error('Este material se usa en otros registros.')
  return new Error(`No se pudo ${accion}.`)
}
