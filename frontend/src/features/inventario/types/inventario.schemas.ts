import { z } from 'zod'
import { numero, texto } from '@/shared/lib/zod'

export const materialFormSchema = z.object({
  codigo: texto('Ingresa el código.'),
  nombre: texto('Ingresa el nombre.'),
  unidad: texto('Ingresa la unidad (hoja, kg, rollo…).'),
  stock_minimo: numero('Ingresa el mínimo.').pipe(z.number().min(0, 'No puede ser negativo.')),
  activo: z.boolean(),
})
export type MaterialFormInput = z.input<typeof materialFormSchema>
export type MaterialForm = z.output<typeof materialFormSchema>

export const productoFormSchema = z.object({
  codigo: texto('Ingresa el código.'),
  nombre: texto('Ingresa el nombre.'),
  categoria: texto('Ingresa la categoría.'),
  precio_venta: numero('Ingresa el precio.').pipe(
    z.number().positive('El precio debe ser mayor que cero.'),
  ),
  es_impreso: z.boolean(),
  activo: z.boolean(),
})
export type ProductoFormInput = z.input<typeof productoFormSchema>
export type ProductoForm = z.output<typeof productoFormSchema>

export const recetaItemSchema = z.object({
  material_id: texto('Elige un material.'),
  cantidad_por_unidad: numero('Ingresa la cantidad.').pipe(
    z.number().positive('Debe ser mayor que cero.'),
  ),
})
export type RecetaItemFormInput = z.input<typeof recetaItemSchema>
export type RecetaItemForm = z.output<typeof recetaItemSchema>

/** BR-010: un ajuste exige motivo; en ajuste la cantidad es el conteo físico (puede ser 0). */
export const movimientoFormSchema = z
  .object({
    tipo: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
    cantidad: numero('Ingresa la cantidad.').pipe(z.number().min(0, 'No puede ser negativa.')),
    motivo: z.string().trim().max(500, 'Máximo 500 caracteres.'),
  })
  .superRefine((d, ctx) => {
    if (d.tipo === 'AJUSTE' && d.motivo.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['motivo'], message: 'El motivo es obligatorio.' })
    }
    if (d.tipo !== 'AJUSTE' && d.cantidad <= 0) {
      ctx.addIssue({ code: 'custom', path: ['cantidad'], message: 'Debe ser mayor que cero.' })
    }
  })
export type MovimientoFormInput = z.input<typeof movimientoFormSchema>
export type MovimientoForm = z.output<typeof movimientoFormSchema>
