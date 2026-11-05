import type { Material, Producto } from '@/features/inventario/types/inventario.types'
import type { ItemMovimiento } from '@/features/inventario/types/item-movimiento'

export function desdeMaterial(m: Material): ItemMovimiento {
  const base = { id: m.id, nombre: m.nombre, unidad: m.unidad }
  return { ...base, tipoItem: 'MATERIAL', stockActual: m.stock_actual, disponible: m.stock_actual }
}

export function desdeProducto(p: Producto): ItemMovimiento {
  return {
    tipoItem: 'PRODUCTO',
    id: p.id,
    nombre: p.nombre,
    unidad: 'unid.',
    stockActual: p.stock_actual,
    disponible: p.stock_disponible,
  }
}

/** Búsqueda local por código o nombre, sin tildes ni mayúsculas. */
export function coincide(texto: string, ...campos: string[]): boolean {
  const normalizar = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim()
  const buscado = normalizar(texto)
  return buscado === '' || campos.some((c) => normalizar(c).includes(buscado))
}
