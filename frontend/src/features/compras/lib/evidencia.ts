// Mismas reglas que el bucket `evidencias` (5 MB, imágenes o PDF), para avisar antes de subir.
const MAX_BYTES = 5 * 1024 * 1024

export const EXTENSION_EVIDENCIA: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

export const ACEPTA_EVIDENCIA = Object.keys(EXTENSION_EVIDENCIA).join(',')

/** Mensaje de error en español si el archivo no se puede subir; `null` si es válido. */
export function validarEvidencia(archivo: File): string | null {
  if (!(archivo.type in EXTENSION_EVIDENCIA)) return 'Solo imágenes (JPG, PNG, WebP) o PDF.'
  if (archivo.size > MAX_BYTES) return 'El archivo pesa más de 5 MB.'
  return null
}
