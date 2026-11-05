import type { ProveedorForm } from '@/features/compras/types/compras.schemas'
import type { Proveedor } from '@/features/compras/types/compras.types'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

// CRUD directo con RLS: solo el Administrador lee y escribe proveedores (BR-004).
const MENSAJES = { '23505': 'Ya existe un proveedor con ese RUC.' }

export async function listarProveedores(): Promise<Proveedor[]> {
  const { data, error } = await requireSupabase()
    .from('proveedores')
    .select('*, proveedor_materiales(material_id)')
    .order('razon_social')
  if (error) throw errorSupabase(error, 'cargar los proveedores')
  return data.map(({ proveedor_materiales, ...p }) => ({
    ...p,
    materiales: proveedor_materiales.map((pm) => pm.material_id),
  }))
}

/**
 * Guarda los datos y sincroniza los materiales que ofrece (agrega los nuevos y quita los que
 * ya no). Son dos tablas de catálogo sin reglas cruzadas, por eso van directo a Supabase.
 */
export async function guardarProveedor(
  { materiales, ...datos }: ProveedorForm,
  actual?: Proveedor,
): Promise<string> {
  const sb = requireSupabase()
  const tabla = sb.from('proveedores')
  const { data, error } = await (actual
    ? tabla.update(datos).eq('id', actual.id)
    : tabla.insert(datos)
  )
    .select('id')
    .single()
  if (error) throw errorSupabase(error, 'guardar el proveedor', MENSAJES)

  const antes = new Set(actual?.materiales ?? [])
  const agregar = materiales.filter((m) => !antes.has(m))
  const quitar = [...antes].filter((m) => !materiales.includes(m))
  if (agregar.length > 0) {
    const filas = agregar.map((material_id) => ({ proveedor_id: data.id, material_id }))
    const res = await sb.from('proveedor_materiales').insert(filas)
    if (res.error) throw errorSupabase(res.error, 'guardar los materiales del proveedor')
  }
  if (quitar.length > 0) {
    const res = await sb
      .from('proveedor_materiales')
      .delete()
      .eq('proveedor_id', data.id)
      .in('material_id', quitar)
    if (res.error) throw errorSupabase(res.error, 'quitar materiales del proveedor')
  }
  return data.id
}

/** Los proveedores no se borran (tienen compras): se desactivan o reactivan. */
export async function cambiarEstadoProveedor(id: string, activo: boolean): Promise<void> {
  const { error } = await requireSupabase().from('proveedores').update({ activo }).eq('id', id)
  if (error) throw errorSupabase(error, activo ? 'activar el proveedor' : 'desactivar el proveedor')
}
