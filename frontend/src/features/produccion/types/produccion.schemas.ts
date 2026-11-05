import { z } from 'zod'
import { numero, texto } from '@/shared/lib/zod'

export const metaFormSchema = z.object({
  producto_id: texto('Elige un producto.'),
  periodo: z.enum(['DIARIA', 'SEMANAL', 'MENSUAL']),
  cantidad: numero('Ingresa la meta.').pipe(z.number().positive('Debe ser mayor que cero.')),
  vigente_desde: texto('Ingresa la fecha.'),
})
export type MetaFormInput = z.input<typeof metaFormSchema>
export type MetaForm = z.output<typeof metaFormSchema>
