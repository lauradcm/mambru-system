import type { Session } from '@supabase/supabase-js'
import type { Tables } from '@/shared/types/database'

export type Perfil = Pick<Tables<'perfiles'>, 'id' | 'nombre' | 'correo' | 'rol' | 'activo'>
export type Sesion = Session

export type EstadoAuth = 'cargando' | 'anonimo' | 'pendiente' | 'autenticado'
