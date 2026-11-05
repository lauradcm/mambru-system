import type {
  CambioComanda,
  ComandaTablero,
  EventoComanda,
} from '@/features/comandas/types/comandas.types'
import type { EstadoComanda } from '@/features/pedidos'
import { api } from '@/shared/lib/api'
import { fechaHoy } from '@/shared/lib/format'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

const SELECT =
  'id, estado, prioridad, actualizado_en, pedido:pedidos(id, codigo, tipo_entrega, ' +
  'fecha_entrega, creado_en, cliente:clientes(nombre), items:pedido_items(cantidad, ' +
  'producto:productos(nombre)))'

/** Tablero: sin canceladas; de las entregadas, solo las de hoy en Lima (Q-65). */
export async function listarTablero(): Promise<ComandaTablero[]> {
  const inicioHoy = `${fechaHoy()}T00:00:00-05:00`
  const { data, error } = await requireSupabase()
    .from('comandas')
    .select(SELECT)
    .neq('estado', 'CANCELADA')
    .or(`estado.neq.ENTREGADA,actualizado_en.gte.${inicioHoy}`)
    .overrideTypes<ComandaTablero[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar las comandas')
  return data
}

export function cambiarEstadoComanda(
  id: string,
  estado: EstadoComanda,
): Promise<{ estado: EstadoComanda }> {
  return api.post(`/comandas/${id}/estado`, { estado })
}

/** Realtime: cada cambio en `comandas` (la RLS filtra lo que ve el usuario). */
export function suscribirComandas(alCambiar: (evento: EventoComanda) => void): () => void {
  const sb = requireSupabase()
  const canal = sb
    .channel('tablero-comandas')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comandas' }, (payload) => {
      if (payload.eventType === 'UPDATE') {
        alCambiar({ tipo: 'UPDATE', fila: payload.new as CambioComanda })
      } else {
        alCambiar({ tipo: payload.eventType })
      }
    })
    .subscribe()
  return () => {
    void sb.removeChannel(canal)
  }
}
