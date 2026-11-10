import type { FilaInvalida } from '@/features/reportes/types/reportes.types'
import { ApiError } from '@/shared/lib/api'

/** Las filas inválidas de un 422 `IMPORTACION_INVALIDA` (BR-030), o `null` si es otro error. */
export function filasInvalidas(error: unknown): { filas: FilaInvalida[]; total: number } | null {
  if (!(error instanceof ApiError) || error.codigo !== 'IMPORTACION_INVALIDA') return null
  const detalle = error.detalle as { filas_invalidas?: FilaInvalida[]; total_invalidas?: number }
  const filas = detalle?.filas_invalidas ?? []
  return { filas, total: detalle?.total_invalidas ?? filas.length }
}
