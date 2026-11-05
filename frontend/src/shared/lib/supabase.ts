import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '@/shared/config/env'
import type { Database } from '@/shared/types/database'

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: clave } = env

export const supabaseConfigurado = Boolean(url && clave)

export const supabase: SupabaseClient<Database> | null =
  url && clave ? createClient<Database>(url, clave) : null

export function requireSupabase(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      'Supabase no está configurado: completa VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }
  return supabase
}
