import { z } from 'zod'
import { normalizarTelefono } from '@/features/clientes/lib/telefono'
import { texto } from '@/shared/lib/zod'

export const clienteFormSchema = z.object({
  nombre: texto('Ingresa el nombre.'),
  telefono: z.string().transform((v, ctx) => {
    const normalizado = normalizarTelefono(v)
    if (normalizado === undefined) {
      ctx.addIssue({ code: 'custom', message: 'Celular de 9 dígitos que empiece con 9.' })
      return z.NEVER
    }
    return normalizado
  }),
  direccion: z
    .string()
    .trim()
    .transform((v) => (v === '' ? null : v)),
  tipo: z.enum(['MAYORISTA', 'MINORISTA']),
  activo: z.boolean(),
})
export type ClienteFormInput = z.input<typeof clienteFormSchema>
export type ClienteForm = z.output<typeof clienteFormSchema>
