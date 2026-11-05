import { z } from 'zod'

/** Número desde un input de texto; acepta coma decimal ("2,5") y rechaza el campo vacío. */
export const numero = (mensaje: string) =>
  z.union([z.string(), z.number()]).transform((v, ctx) => {
    const n = typeof v === 'number' ? v : v.trim() === '' ? Number.NaN : Number(v.replace(',', '.'))
    if (!Number.isFinite(n)) {
      ctx.addIssue({ code: 'custom', message: mensaje })
      return z.NEVER
    }
    return n
  })

/** Texto obligatorio (sin espacios a los lados). */
export const texto = (mensaje: string) => z.string().trim().min(1, { error: mensaje })
