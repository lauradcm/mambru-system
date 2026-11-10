import type { Archivo } from '@/shared/lib/api'

/** Ofrece al navegador guardar un archivo descargado de la API (Excel, PDF). */
export function guardarArchivo({ blob, nombre }: Archivo): void {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  // El navegador ya tomó el blob; liberarlo en el mismo turno puede cancelar la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
