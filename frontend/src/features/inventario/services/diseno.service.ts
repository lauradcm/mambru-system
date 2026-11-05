import { api } from '@/shared/lib/api'

/** BR-018: el Administrador avisa que cambió el diseño; el contador vuelve a 0 (API). */
export function renovarDiseno(productoId: string): Promise<{ lotes_desde_cambio_diseno: number }> {
  return api.post(`/productos/${productoId}/diseno-renovado`)
}
