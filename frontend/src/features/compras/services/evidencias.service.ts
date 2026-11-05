import { EXTENSION_EVIDENCIA, validarEvidencia } from '@/features/compras/lib/evidencia'
import { requireSupabase } from '@/shared/lib/supabase'

// Bucket privado `evidencias` (BR-004): solo el Administrador sube y lee; se muestra con URL
// firmada.
const BUCKET = 'evidencias'

/** Sube a `<carpeta>/<id>.<ext>` (reemplaza si existe) y devuelve la ruta. */
export async function subirEvidencia(
  carpeta: 'cotizaciones' | 'compras',
  id: string,
  archivo: File,
): Promise<string> {
  const invalido = validarEvidencia(archivo)
  if (invalido) throw new Error(invalido)
  const path = `${carpeta}/${id}.${EXTENSION_EVIDENCIA[archivo.type]}`
  const { error } = await requireSupabase()
    .storage.from(BUCKET)
    .upload(path, archivo, { upsert: true, contentType: archivo.type })
  if (error) throw new Error('No se pudo subir la evidencia.')
  return path
}

/** URL firmada por 10 minutos (el bucket es privado). */
export async function urlEvidencia(path: string): Promise<string> {
  const { data, error } = await requireSupabase().storage.from(BUCKET).createSignedUrl(path, 600)
  if (error) throw new Error('No se pudo abrir la evidencia.')
  return data.signedUrl
}
