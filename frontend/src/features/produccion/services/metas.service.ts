import type { MetaForm } from '@/features/produccion/types/produccion.schemas'
import type { Avance, Meta, Periodo } from '@/features/produccion/types/produccion.types'
import { api } from '@/shared/lib/api'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// Metas: CRUD directo con RLS (solo el Administrador escribe). El avance lo calcula la API.
const MENSAJES = { '23505': 'Ya hay una meta de ese producto y periodo desde esa fecha.' }

export async function listarMetas(): Promise<Meta[]> {
  const { data, error } = await requireSupabase()
    .from('metas_produccion')
    .select('id, producto_id, periodo, cantidad, vigente_desde, producto:productos(nombre)')
    .order('vigente_desde', { ascending: false })
    .overrideTypes<Meta[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar las metas')
  return data
}

export async function crearMeta(datos: MetaForm): Promise<void> {
  const { error } = await requireSupabase().from('metas_produccion').insert(datos)
  if (error) throw errorSupabase(error, 'guardar la meta', MENSAJES)
}

export async function borrarMeta(id: string): Promise<void> {
  const { error } = await requireSupabase().from('metas_produccion').delete().eq('id', id)
  if (error) throw errorSupabase(error, 'borrar la meta')
}

export function obtenerAvance(periodo: Periodo): Promise<Avance[]> {
  return api.get<Avance[]>(`/produccion/avance?periodo=${periodo}`)
}
