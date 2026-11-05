import type { AuthChangeEvent } from '@supabase/supabase-js'
import { traducirErrorAuth, traducirErrorLogin } from '@/features/auth/services/auth.errors'
import type { Perfil, Sesion } from '@/features/auth/types/auth.types'
import { requireSupabase } from '@/shared/lib/supabase'

const auth = () => requireSupabase().auth

export async function ingresar(correo: string, contrasena: string): Promise<void> {
  const { error } = await auth()
    .signInWithPassword({ email: correo, password: contrasena })
    .catch((e: unknown) => ({ error: e }))
  if (error) throw traducirErrorLogin(error)
}

export async function registrarse(nombre: string, correo: string, contrasena: string) {
  const { error } = await auth().signUp({
    email: correo,
    password: contrasena,
    // BR-002: solo se envía el nombre; el rol lo decide la base.
    options: { data: { nombre }, emailRedirectTo: `${window.location.origin}/` },
  })
  if (error) throw traducirErrorAuth(error)
}

/** Siempre resuelve igual exista o no el correo, para no revelar cuentas. */
export async function recuperarContrasena(correo: string): Promise<void> {
  const { error } = await auth().resetPasswordForEmail(correo, {
    redirectTo: `${window.location.origin}/nueva-contrasena`,
  })
  if (error?.code === 'over_email_send_rate_limit') throw traducirErrorAuth(error)
}

export async function actualizarContrasena(contrasena: string): Promise<void> {
  const { error } = await auth().updateUser({ password: contrasena })
  if (error) throw traducirErrorAuth(error)
}

export async function salir(): Promise<void> {
  await auth().signOut()
}

export async function obtenerPerfil(id: string): Promise<Perfil | null> {
  const { data, error } = await requireSupabase()
    .from('perfiles')
    .select('id, nombre, correo, rol, activo')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error('No se pudo cargar tu perfil.')
  return data
}

export function escucharSesion(
  alCambiar: (evento: AuthChangeEvent, sesion: Sesion | null) => void,
): () => void {
  const { data } = auth().onAuthStateChange(alCambiar)
  return () => data.subscription.unsubscribe()
}
