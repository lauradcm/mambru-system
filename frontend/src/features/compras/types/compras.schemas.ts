import { z } from 'zod'
import { numero, texto } from '@/shared/lib/zod'

const opcional = z
  .string()
  .trim()
  .transform((v) => (v === '' ? null : v))

export const proveedorFormSchema = z.object({
  razon_social: texto('Ingresa la razón social.'),
  ruc: z
    .string()
    .trim()
    .regex(/^\d{11}$/, 'El RUC tiene 11 dígitos.'),
  contacto_nombre: opcional,
  telefono: opcional,
  correo: z
    .string()
    .trim()
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Correo no válido.')
    .transform((v) => (v === '' ? null : v)),
  activo: z.boolean(),
  materiales: z.array(z.string()),
})
export type ProveedorFormInput = z.input<typeof proveedorFormSchema>
export type ProveedorForm = z.output<typeof proveedorFormSchema>

export const cotizacionFormSchema = z.object({
  proveedor_id: texto('Elige un proveedor.'),
  material_id: texto('Elige un material.'),
  fecha: texto('Ingresa la fecha.'),
  precio_millar: numero('Ingresa el precio por millar.').pipe(
    z.number().positive('Debe ser mayor que cero.').max(9_999_999_999.99, 'Precio demasiado alto.'),
  ),
})
export type CotizacionFormInput = z.input<typeof cotizacionFormSchema>
export type CotizacionForm = z.output<typeof cotizacionFormSchema>

const compraItemSchema = z.object({
  material_id: texto('Elige un material.'),
  cantidad: numero('Ingresa la cantidad.').pipe(z.number().positive('Debe ser mayor que cero.')),
  precio_unitario: numero('Ingresa el precio.').pipe(z.number().min(0, 'No puede ser negativo.')),
})

export const compraFormSchema = z
  .object({
    proveedor_id: texto('Elige un proveedor.'),
    items: z.array(compraItemSchema).min(1, 'Agrega al menos un material.'),
  })
  .superRefine((d, ctx) => {
    const vistos = new Set<string>()
    d.items.forEach((item, i) => {
      if (vistos.has(item.material_id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', i, 'material_id'],
          message: 'Este material ya está en la compra.',
        })
      }
      vistos.add(item.material_id)
    })
  })
export type CompraFormInput = z.input<typeof compraFormSchema>
export type CompraForm = z.output<typeof compraFormSchema>
