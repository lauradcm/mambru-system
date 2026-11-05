import { z } from 'zod'

// Supabase es opcional mientras no se configure el proyecto en la nube (open-questions R-04):
// la app arranca igual y avisa en vez de romperse.
// Una variable vacía en el .env cuenta como no definida.
const opcional = <T extends z.ZodType>(esquema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), esquema.optional())

const esquemaEnv = z.object({
  // URL absoluta o ruta relativa (`/api/v1`, servida por el proxy de Vite en desarrollo).
  VITE_API_URL: z.union([z.url(), z.string().startsWith('/')]).default('/api/v1'),
  VITE_SUPABASE_URL: opcional(z.url()),
  // Solo la clave publicable: rechaza la anon heredada (un JWT) y la secreta.
  VITE_SUPABASE_PUBLISHABLE_KEY: opcional(z.string().startsWith('sb_publishable_')),
})

const resultado = esquemaEnv.safeParse(import.meta.env)

if (!resultado.success) {
  throw new Error(`Variables de entorno inválidas: ${z.prettifyError(resultado.error)}`)
}

export const env = resultado.data
