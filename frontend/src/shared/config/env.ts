import { z } from 'zod'

// Supabase es opcional mientras no se configure el proyecto en la nube (open-questions R-04):
// la app arranca igual y avisa en vez de romperse.
const esquemaEnv = z.object({
  VITE_API_URL: z.url().default('http://localhost:8000/api/v1'),
  VITE_SUPABASE_URL: z.url().optional(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().startsWith('sb_publishable_').optional(),
})

const resultado = esquemaEnv.safeParse(import.meta.env)

if (!resultado.success) {
  throw new Error(`Variables de entorno inválidas: ${z.prettifyError(resultado.error)}`)
}

export const env = resultado.data
