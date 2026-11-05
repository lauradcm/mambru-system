import { z } from 'zod'
import { numero, texto } from '@/shared/lib/zod'

const itemSchema = z.object({
  producto_id: texto('Elige un producto.'),
  cantidad: numero('Ingresa la cantidad.').pipe(z.number().positive('Debe ser mayor que cero.')),
})

export const pedidoFormSchema = z
  .object({
    cliente_id: z.string(),
    tipo_entrega: z.enum(['INMEDIATA', 'PROGRAMADA']),
    fecha_entrega: z.string(),
    items: z.array(itemSchema).min(1, 'Agrega al menos un producto.'),
  })
  .superRefine((d, ctx) => {
    const vistos = new Set<string>()
    d.items.forEach((item, i) => {
      if (vistos.has(item.producto_id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', i, 'producto_id'],
          message: 'Este producto ya está en el pedido.',
        })
      }
      vistos.add(item.producto_id)
    })
  })
export type PedidoFormInput = z.input<typeof pedidoFormSchema>
export type PedidoForm = z.output<typeof pedidoFormSchema>
