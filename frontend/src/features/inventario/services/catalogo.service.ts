import type {
  MaterialForm,
  ProductoForm,
  RecetaItemForm,
} from '@/features/inventario/types/inventario.schemas'
import type { Material, Producto, RecetaItem } from '@/features/inventario/types/inventario.types'
import { requireSupabase } from '@/shared/lib/supabase'
import { errorSupabase } from '@/shared/lib/supabase-error'

const MENSAJES = { '23503': 'Este material se usa en otros registros.' }

// CRUD directo con RLS (solo el Administrador escribe). Las columnas de stock no se envían:
// el navegador no tiene privilegio sobre ellas (BR-013).

export async function listarMateriales(): Promise<Material[]> {
  const { data, error } = await requireSupabase().from('materiales').select('*').order('nombre')
  if (error) throw errorSupabase(error, 'cargar los materiales', MENSAJES)
  return data
}

export async function guardarMaterial(datos: MaterialForm, id?: string): Promise<Material> {
  const tabla = requireSupabase().from('materiales')
  const { data, error } = await (id ? tabla.update(datos).eq('id', id) : tabla.insert(datos))
    .select('*')
    .single()
  if (error) throw errorSupabase(error, 'guardar el material', MENSAJES)
  return data
}

function aProducto(fila: Omit<Producto, 'stock_disponible'> & { stock_disponible: number | null }) {
  return { ...fila, stock_disponible: fila.stock_disponible ?? 0 }
}

export async function listarProductos(): Promise<Producto[]> {
  const { data, error } = await requireSupabase()
    .from('v_stock_productos')
    .select('*')
    .order('nombre')
  if (error) throw errorSupabase(error, 'cargar los productos', MENSAJES)
  return data.map(aProducto)
}

export async function obtenerProducto(id: string): Promise<Producto | null> {
  const { data, error } = await requireSupabase()
    .from('v_stock_productos')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw errorSupabase(error, 'cargar el producto', MENSAJES)
  return data ? aProducto(data) : null
}

export async function guardarProducto(datos: ProductoForm, id?: string): Promise<string> {
  const tabla = requireSupabase().from('productos')
  const { data, error } = await (id ? tabla.update(datos).eq('id', id) : tabla.insert(datos))
    .select('id')
    .single()
  if (error) throw errorSupabase(error, 'guardar el producto', MENSAJES)
  return data.id
}

export async function listarReceta(productoId: string): Promise<RecetaItem[]> {
  const { data, error } = await requireSupabase()
    .from('recetas')
    .select(
      'producto_id, material_id, cantidad_por_unidad, material:materiales(codigo, nombre, unidad)',
    )
    .eq('producto_id', productoId)
  if (error) throw errorSupabase(error, 'cargar la receta', MENSAJES)
  return data.sort((a, b) => a.material.nombre.localeCompare(b.material.nombre))
}

/** Agrega el material a la receta o cambia su cantidad si ya estaba. */
export async function guardarRecetaItem(productoId: string, item: RecetaItemForm): Promise<void> {
  const { error } = await requireSupabase()
    .from('recetas')
    .upsert({ producto_id: productoId, ...item }, { onConflict: 'producto_id,material_id' })
  if (error) throw errorSupabase(error, 'guardar la receta', MENSAJES)
}

export async function quitarRecetaItem(productoId: string, materialId: string): Promise<void> {
  const { error } = await requireSupabase()
    .from('recetas')
    .delete()
    .eq('producto_id', productoId)
    .eq('material_id', materialId)
  if (error) throw errorSupabase(error, 'quitar el material', MENSAJES)
}
