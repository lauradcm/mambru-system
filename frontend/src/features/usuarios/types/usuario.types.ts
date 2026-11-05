import { z } from 'zod'
import { ROLES } from '@/shared/config/roles'
import type { Tables } from '@/shared/types/database'

export type Usuario = Pick<
  Tables<'perfiles'>,
  'id' | 'nombre' | 'correo' | 'rol' | 'activo' | 'creado_en'
>

export const usuarioFormSchema = z.object({
  rol: z.enum(ROLES),
  activo: z.boolean(),
})

export type UsuarioFormInput = z.infer<typeof usuarioFormSchema>
