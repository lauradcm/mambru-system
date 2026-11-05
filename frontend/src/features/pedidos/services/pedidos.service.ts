import type { PedidoForm } from '@/features/pedidos/types/pedidos.schemas'
import type {
  Confirmacion,
  PedidoDetalle,
  PedidoResumen,
} from '@/features/pedidos/types/pedidos.types'
import { api } from '@/shared/lib/api'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// Lecturas directas con RLS (es_activo). Toda escritura va por la API: reserva stock y
// calcula montos en el servidor (BR-022, BR-029).
const RESUMEN =
  'id, codigo, estado, origen, tipo_entrega, fecha_entrega, total, saldo, creado_en, ' +
  'cliente:clientes(id, nombre)'

export async function listarPedidos(): Promise<PedidoResumen[]> {
  const { data, error } = await requireSupabase()
    .from('pedidos')
    .select(RESUMEN)
    .order('creado_en', { ascending: false })
    .limit(300)
    .overrideTypes<PedidoResumen[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar los pedidos')
  return data
}

export async function obtenerPedido(id: string): Promise<PedidoDetalle | null> {
  const { data, error } = await requireSupabase()
    .from('pedidos')
    .select(
      `${RESUMEN}, motivo_cancelacion, texto_original, mensajes:mensajes_whatsapp(telefono), ` +
        'items:pedido_items(id, producto_id, cantidad, precio_unitario, cantidad_reservada, ' +
        'cantidad_entregada, producto:productos(nombre)), ' +
        'pagos(id, comprobante_numero, monto, medio, creado_en), ' +
        'comanda:comandas(id, estado, prioridad, historial:comanda_historial(id, estado, creado_en))',
    )
    .eq('id', id)
    .order('creado_en', { referencedTable: 'pagos' })
    .limit(1, { referencedTable: 'mensajes_whatsapp' })
    .maybeSingle()
    .overrideTypes<PedidoDetalle | null, { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar el pedido')
  if (data?.comanda) data.comanda.historial.sort((a, b) => a.id - b.id)
  return data
}

function cuerpo(datos: PedidoForm) {
  return {
    cliente_id: datos.cliente_id || null,
    tipo_entrega: datos.tipo_entrega,
    fecha_entrega:
      datos.tipo_entrega === 'PROGRAMADA' && datos.fecha_entrega ? datos.fecha_entrega : null,
    items: datos.items,
  }
}

export function guardarBorrador(
  datos: PedidoForm,
  id?: string,
): Promise<{ id: string; codigo: string }> {
  return id ? api.put(`/pedidos/${id}`, cuerpo(datos)) : api.post('/pedidos', cuerpo(datos))
}

export function confirmarPedido(id: string): Promise<Confirmacion> {
  return api.post(`/pedidos/${id}/confirmar`)
}

export function cancelarPedido(id: string, motivo: string): Promise<{ codigo: string }> {
  return api.post(`/pedidos/${id}/cancelar`, { motivo })
}

/** Realtime de `pedidos` (publicado en 0006): la bandeja de WhatsApp se actualiza sola. */
export function suscribirPedidos(alCambiar: () => void): () => void {
  const sb = requireSupabase()
  const canal = sb
    .channel('lista-pedidos')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, alCambiar)
    .subscribe()
  return () => {
    void sb.removeChannel(canal)
  }
}
