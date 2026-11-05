import type { CompraPendiente, RecepcionRegistrada } from '@/features/compras/types/compras.types'
import { api } from '@/shared/lib/api'

// Solo API: el Trabajador no lee compras en Supabase y esta respuesta no trae precios (RNF-02).

export function listarPendientes(): Promise<CompraPendiente[]> {
  return api.get<CompraPendiente[]>('/compras/pendientes')
}

export function registrarRecepcion(
  compraId: string,
  items: { material_id: string; cantidad: number }[],
  confirmarExceso: boolean,
): Promise<RecepcionRegistrada> {
  return api.post<RecepcionRegistrada>(`/compras/${compraId}/recepciones`, {
    items,
    confirmar_exceso: confirmarExceso,
  })
}
