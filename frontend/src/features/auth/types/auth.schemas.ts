import { z } from 'zod'

export const REQUISITOS_CONTRASENA = [
  { id: 'largo', texto: 'Al menos 8 caracteres', cumple: (v: string) => v.length >= 8 },
  { id: 'letra', texto: 'Una letra', cumple: (v: string) => /\p{L}/u.test(v) },
  { id: 'numero', texto: 'Un número', cumple: (v: string) => /\d/.test(v) },
] as const

const correo = z
  .string()
  .trim()
  .min(1, 'Ingresa tu correo electrónico')
  .pipe(z.email('Ingresa un correo válido'))

const contrasenaNueva = z.string().refine((v) => REQUISITOS_CONTRASENA.every((r) => r.cumple(v)), {
  message: 'La contraseña no cumple los requisitos',
})

export const loginSchema = z.object({
  correo,
  contrasena: z.string().min(1, 'Ingresa tu contraseña'),
})

export const registroSchema = z
  .object({
    nombre: z.string().trim().min(2, 'Ingresa tu nombre'),
    correo,
    contrasena: contrasenaNueva,
    confirmacion: z.string(),
  })
  .refine((d) => d.contrasena === d.confirmacion, {
    path: ['confirmacion'],
    message: 'Las contraseñas no coinciden',
  })

export const recuperarSchema = z.object({ correo })

export const nuevaContrasenaSchema = z
  .object({ contrasena: contrasenaNueva, confirmacion: z.string() })
  .refine((d) => d.contrasena === d.confirmacion, {
    path: ['confirmacion'],
    message: 'Las contraseñas no coinciden',
  })

export type LoginInput = z.infer<typeof loginSchema>
export type RegistroInput = z.infer<typeof registroSchema>
export type RecuperarInput = z.infer<typeof recuperarSchema>
export type NuevaContrasenaInput = z.infer<typeof nuevaContrasenaSchema>
