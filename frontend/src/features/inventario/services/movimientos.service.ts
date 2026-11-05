import type { MovimientoForm } from '@/features/inventario/types/inventario.schemas'
import type {
  Alerta,
  FiltrosMovimientos,
  MovimientoRegistrado,
  PaginaMovimientos,
  TipoItem,
} from '@/features/inventario/types/inventario.types'
import { api } from '@/shared/lib/api'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

export const TAMANO_PAGINA = 20

// Lima no tiene horario de verano: UTC−5 todo el año.
const inicioDelDia = (fecha: string) => `${fecha}T00:00:00-05:00`
const finDelDia = (fecha: string) => `${fecha}T23:59:59.999-05:00`

const SELECT_MOVIMIENTO = `id, tipo_item, tipo, cantidad, stock_resultante, motivo, origen, creado_en,
  material:materiales(nombre, unidad), producto:productos(nombre), usuario:perfiles(nombre)`

/** Historial (CUS-13): solo lectura, del más reciente al más antiguo, paginado. */
export async function listarMovimientos(f: FiltrosMovimientos): Promise<PaginaMovimientos> {
  let consulta = requireSupabase()
    .from('movimientos_inventario')
    .select(SELECT_MOVIMIENTO, { count: 'exact' })
    .order('creado_en', { ascending: false })
  if (f.tipoItem) consulta = consulta.eq('tipo_item', f.tipoItem)
  if (f.itemId) {
    consulta = consulta.eq(f.tipoItem === 'PRODUCTO' ? 'producto_id' : 'material_id', f.itemId)
  }
  if (f.desde) consulta = consulta.gte('creado_en', inicioDelDia(f.desde))
  if (f.hasta) consulta = consulta.lte('creado_en', finDelDia(f.hasta))
  const desde = f.pagina * TAMANO_PAGINA
  const { data, error, count } = await consulta.range(desde, desde + TAMANO_PAGINA - 1)
  if (error) throw errorSupabase(error, 'cargar los movimientos')
  return {
    total: count ?? 0,
    filas: data.map(({ material, producto, usuario, ...m }) => ({
      ...m,
      item: material?.nombre ?? producto?.nombre ?? '—',
      unidad: material?.unidad ?? null,
      usuario: usuario?.nombre ?? null,
    })),
  }
}

/** Escritura por la API: el stock solo lo cambia el servidor (BR-010, BR-013). */
export function registrarMovimiento(
  tipoItem: TipoItem,
  itemId: string,
  datos: MovimientoForm,
): Promise<MovimientoRegistrado> {
  return api.post<MovimientoRegistrado>('/inventario/movimientos', {
    tipo_item: tipoItem,
    item_id: itemId,
    tipo: datos.tipo,
    cantidad: datos.cantidad,
    motivo: datos.motivo || null,
  })
}

export async function listarAlertasNoLeidas(): Promise<Alerta[]> {
  const { data, error } = await requireSupabase()
    .from('alertas')
    .select('*')
    .eq('leida', false)
    .order('creado_en', { ascending: false })
  if (error) throw errorSupabase(error, 'cargar las alertas')
  return data
}

/** El navegador solo puede cambiar `leida` (privilegio por columna). */
export async function marcarAlertasLeidas(ids: string[]): Promise<void> {
  const { error } = await requireSupabase().from('alertas').update({ leida: true }).in('id', ids)
  if (error) throw errorSupabase(error, 'marcar las alertas')
}
