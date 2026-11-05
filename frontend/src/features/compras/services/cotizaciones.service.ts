import { subirEvidencia } from '@/features/compras/services/evidencias.service'
import type { CotizacionForm } from '@/features/compras/types/compras.schemas'
import type { Cotizacion } from '@/features/compras/types/compras.types'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// CRUD directo con RLS (BR-004: solo el Administrador). precio_unitario lo calcula la base
// (BR-006) y creado_por lo pone la base (BR-029): el navegador no los envía.
const SELECT =
  'id, fecha, precio_millar, precio_unitario, evidencia_path, ' +
  'proveedor:proveedores(id, razon_social), material:materiales(id, codigo, nombre, unidad)'

export async function listarCotizaciones(): Promise<Cotizacion[]> {
  const { data, error } = await requireSupabase()
    .from('cotizaciones')
    .select(SELECT)
    .order('fecha', { ascending: false })
    .order('creado_en', { ascending: false })
    .overrideTypes<Cotizacion[], { merge: false }>()
  if (error) throw errorSupabase(error, 'cargar las cotizaciones')
  return data
}

/** Registra la cotización y, si hay archivo, lo sube a `cotizaciones/{id}` y guarda la ruta. */
export async function registrarCotizacion(datos: CotizacionForm, evidencia?: File): Promise<void> {
  const sb = requireSupabase()
  const { data, error } = await sb.from('cotizaciones').insert(datos).select('id').single()
  if (error) throw errorSupabase(error, 'registrar la cotización')
  if (!evidencia) return

  const path = await subirEvidencia('cotizaciones', data.id, evidencia).catch((e: Error) => {
    throw new Error(`La cotización se guardó, pero no su evidencia: ${e.message}`)
  })
  const res = await sb.from('cotizaciones').update({ evidencia_path: path }).eq('id', data.id)
  if (res.error) throw errorSupabase(res.error, 'guardar la evidencia')
}
