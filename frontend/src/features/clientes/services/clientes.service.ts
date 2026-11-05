import type { ClienteForm } from '@/features/clientes/types/clientes.schemas'
import type { Cliente, CompraCliente } from '@/features/clientes/types/clientes.types'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// CRUD directo con RLS (es_activo). La clasificación la protege el trigger BR-020: si el
// Trabajador intenta cambiarla, la base responde 42501.
const MENSAJES = { '23505': 'Ya existe un cliente con ese teléfono.' }

export async function listarClientes(): Promise<Cliente[]> {
  const { data, error } = await requireSupabase().from('clientes').select('*').order('nombre')
  if (error) throw errorSupabase(error, 'cargar los clientes')
  return data
}

export async function guardarCliente(datos: ClienteForm, id?: string): Promise<Cliente> {
  const tabla = requireSupabase().from('clientes')
  const { data, error } = await (id ? tabla.update(datos).eq('id', id) : tabla.insert(datos))
    .select('*')
    .single()
  if (error) throw errorSupabase(error, 'guardar el cliente', MENSAJES)
  return data
}

/**
 * CUS-21: el Administrador ve las ventas con su total; el Trabajador (sin acceso a ventas,
 * BR-004) ve los pedidos entregados del cliente sin montos.
 */
export async function historialCliente(
  clienteId: string,
  esAdmin: boolean,
): Promise<CompraCliente[]> {
  const sb = requireSupabase()
  if (esAdmin) {
    const { data, error } = await sb
      .from('ventas')
      .select('id, fecha, total, pedido:pedidos(codigo)')
      .eq('cliente_id', clienteId)
      .order('fecha', { ascending: false })
      .overrideTypes<
        { id: string; fecha: string; total: number; pedido: { codigo: string } | null }[],
        { merge: false }
      >()
    if (error) throw errorSupabase(error, 'cargar el historial')
    return data.map((v) => ({
      id: v.id,
      codigo: v.pedido?.codigo ?? 'Histórico',
      fecha: v.fecha,
      total: v.total,
    }))
  }
  const { data, error } = await sb
    .from('pedidos')
    .select('id, codigo, fecha_entrega, creado_en')
    .eq('cliente_id', clienteId)
    .eq('estado', 'ENTREGADO')
    .order('creado_en', { ascending: false })
  if (error) throw errorSupabase(error, 'cargar el historial')
  return data.map((p) => ({
    id: p.id,
    codigo: p.codigo,
    fecha: p.fecha_entrega ?? p.creado_en,
    total: null,
  }))
}
