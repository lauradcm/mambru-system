import { api } from '@/shared/lib/api'
import { requireSupabase, supabaseConfigurado } from '@/shared/lib/supabase'

export interface Health {
  ok: boolean
}

export const supabaseDisponible = supabaseConfigurado

export function obtenerHealth(): Promise<Health> {
  return api.get<Health>('/health')
}

/** Versión corta de Postgres (`PostgreSQL 17.6`) vía `rpc('version_db')` de 0001_base.sql. */
export async function obtenerVersionDb(): Promise<string> {
  const { data, error } = await requireSupabase().rpc('version_db')
  if (error) throw new Error('No se pudo leer la versión de la base de datos.')
  return data.split(' ').slice(0, 2).join(' ')
}
