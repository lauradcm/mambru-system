// PROVISIONAL: escrito a mano con la forma de `supabase gen types` para la migración 0001_base.
// Se sobrescribe con `npm run db:types` en cuanto el proyecto de Supabase esté enlazado.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '13.0.5'
  }
  public: {
    Tables: { [_ in never]: never }
    Views: { [_ in never]: never }
    Functions: {
      version_db: { Args: never; Returns: string }
    }
    Enums: {
      rol_usuario: 'ADMINISTRADOR' | 'TRABAJADOR'
    }
    CompositeTypes: { [_ in never]: never }
  }
}

type DefaultSchema = Database['public']

export type Enums<T extends keyof DefaultSchema['Enums']> = DefaultSchema['Enums'][T]

export const Constants = {
  public: {
    Enums: {
      rol_usuario: ['ADMINISTRADOR', 'TRABAJADOR'],
    },
  },
} as const
