import type {
  FiltrosLotes,
  LoteCreado,
  LoteDetalle,
  LoteResumen,
  OrigenLote,
  ResumenProduccion,
} from '@/features/produccion/types/produccion.types'
import { api } from '@/shared/lib/api'
import { fechaHoy } from '@/shared/lib/format'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// Lecturas directas con RLS (es_activo). Toda escritura va por la API: cambia stock.
const RESUMEN =
  'id, numero, origen, estado, cantidad_planificada, cantidad_producida, diferencia, ' +
  'creado_en, producto:productos(id, nombre)'

// Lima no tiene horario de verano: siempre UTC-5.
const inicioEnLima = (fecha: string) => `${fecha}T00:00:00-05:00`

export async function listarLotes(filtros: FiltrosLotes): Promise<LoteResumen[]> {
  let query = requireSupabase().from('lotes').select(RESUMEN)
  if (filtros.estado) query = query.eq('estado', filtros.estado)
  if (filtros.origen) query = query.eq('origen', filtros.origen)
  const { data, error } = await query
    .order('creado_en', { ascending: false })
    .limit(100)
    .overrideTypes<LoteResumen[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar los lotes')
  return data
}

export async function obtenerLote(id: string): Promise<LoteDetalle | null> {
  const { data, error } = await requireSupabase()
    .from('lotes')
    .select(
      `${RESUMEN}, causa_diferencia, terminado_en, ` +
        'consumos:lote_consumos(material_id, cantidad_esperada, cantidad_real, ' +
        'material:materiales(nombre, unidad))',
    )
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<LoteDetalle | null, { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar el lote')
  return data
}

/** Tarjetas: lotes en proceso, unidades producidas hoy y registros de merma del mes (Lima). */
export async function obtenerResumen(): Promise<ResumenProduccion> {
  const sb = requireSupabase()
  const hoy = fechaHoy()
  const [enProceso, hoyTerminados, mermas] = await Promise.all([
    sb.from('lotes').select('id', { count: 'exact', head: true }).eq('estado', 'EN_PROCESO'),
    sb.from('lotes').select('cantidad_producida').gte('terminado_en', inicioEnLima(hoy)),
    sb
      .from('mermas')
      .select('id', { count: 'exact', head: true })
      .gte('creado_en', inicioEnLima(`${hoy.slice(0, 8)}01`)),
  ])
  const error = enProceso.error ?? hoyTerminados.error ?? mermas.error
  if (error) throw errorSupabase(error, 'cargar el resumen de producción')
  return {
    enProceso: enProceso.count ?? 0,
    producidoHoy: (hoyTerminados.data ?? []).reduce((t, l) => t + (l.cantidad_producida ?? 0), 0),
    mermasDelMes: mermas.count ?? 0,
  }
}

export function crearLote(datos: {
  producto_id: string
  cantidad_planificada: number
  origen: OrigenLote
  pedido_id?: string
}): Promise<LoteCreado> {
  return api.post<LoteCreado>('/lotes', datos)
}

export function registrarConsumo(
  loteId: string,
  items: { material_id: string; cantidad_real: number }[],
): Promise<LoteDetalle> {
  return api.post(`/lotes/${loteId}/consumo`, { items })
}

export function registrarProduccion(
  loteId: string,
  datos: { cantidad_producida: number; causa_diferencia: string },
): Promise<LoteDetalle> {
  return api.post(`/lotes/${loteId}/produccion`, datos)
}

export function registrarMerma(datos: {
  lote_id?: string
  tipo_item: 'MATERIAL' | 'PRODUCTO'
  item_id: string
  cantidad: number
  causa: string
}): Promise<{ id: string }> {
  return api.post('/mermas', datos)
}
