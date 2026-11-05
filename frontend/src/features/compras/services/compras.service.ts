import { subirEvidencia } from '@/features/compras/services/evidencias.service'
import type { CompraForm } from '@/features/compras/types/compras.schemas'
import type {
  CompraDetalle,
  CompraResumen,
  FiltrosCompras,
} from '@/features/compras/types/compras.types'
import { api } from '@/shared/lib/api'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// Lecturas directas con RLS (BR-004: solo el Administrador ve compras). La escritura va por la
// API: el total lo calcula el servidor (BR-029).
const RESUMEN = 'id, codigo, fecha, estado, total, proveedor:proveedores(id, razon_social)'

export async function listarCompras(filtros: FiltrosCompras): Promise<CompraResumen[]> {
  let query = requireSupabase().from('compras').select(RESUMEN)
  if (filtros.estado) query = query.eq('estado', filtros.estado)
  if (filtros.desde) query = query.gte('fecha', filtros.desde)
  if (filtros.hasta) query = query.lte('fecha', filtros.hasta)
  const { data, error } = await query
    .order('fecha', { ascending: false })
    .order('codigo', { ascending: false })
    .overrideTypes<CompraResumen[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar las compras')
  return data
}

export async function obtenerCompra(id: string): Promise<CompraDetalle | null> {
  const { data, error } = await requireSupabase()
    .from('compras')
    .select(
      `${RESUMEN}, evidencia_path, creado_en, ` +
        'items:compra_items(id, cantidad, cantidad_recibida, precio_unitario, ' +
        'material:materiales(id, codigo, nombre, unidad)), ' +
        'recepciones(id, creado_en, observacion, items:recepcion_items(material_id, cantidad))',
    )
    .eq('id', id)
    .order('creado_en', { referencedTable: 'recepciones', ascending: false })
    .maybeSingle()
    .overrideTypes<CompraDetalle | null, { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar la compra')
  return data
}

/** Q-38: la evidencia se sube antes (la compra aún no existe) con un uuid propio. */
export async function registrarCompra(datos: CompraForm, evidencia?: File): Promise<CompraResumen> {
  const evidencia_path = evidencia
    ? await subirEvidencia('compras', crypto.randomUUID(), evidencia)
    : undefined
  return api.post<CompraResumen>('/compras', { ...datos, evidencia_path })
}
