import type { Usuario, UsuarioFormInput } from '@/features/usuarios/types/usuario.types'
import { api } from '@/shared/lib/api'
import { requireSupabase } from '@/shared/lib/supabase'

/** Lectura directa por Supabase: la RLS solo deja ver a todos al Administrador (BR-004). */
export async function listarUsuarios(): Promise<Usuario[]> {
  const { data, error } = await requireSupabase()
    .from('perfiles')
    .select('id, nombre, correo, rol, activo, creado_en')
    .order('creado_en', { ascending: false })
  if (error) throw new Error('No se pudieron cargar los usuarios.')
  return data
}

/** Escritura por la API: solo el Administrador cambia rol o estado (BR-005). */
export function actualizarUsuario(
  id: string,
  cambios: Partial<UsuarioFormInput>,
): Promise<Usuario> {
  return api.patch<Usuario>(`/usuarios/${id}`, cambios)
}
