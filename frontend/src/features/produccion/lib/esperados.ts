import type { Material, RecetaItem } from '@/features/inventario'
import type { MaterialEsperado } from '@/features/produccion/types/produccion.types'

const milesimas = (n: number) => Math.round(n * 1000) / 1000

/**
 * Vista previa de BR-014 (receta × cantidad, a milésimas) con el stock actual. El servidor la
 * vuelve a calcular al crear el lote; aquí solo sirve para avisar faltantes antes de crearlo.
 */
export function calcularEsperados(
  receta: RecetaItem[],
  materiales: Material[],
  cantidad: number,
): MaterialEsperado[] {
  return receta.map((r) => ({
    material_id: r.material_id,
    nombre: r.material.nombre,
    unidad: r.material.unidad,
    esperado: Math.max(milesimas(r.cantidad_por_unidad * cantidad), 0.001),
    stock: materiales.find((m) => m.id === r.material_id)?.stock_actual ?? 0,
  }))
}

export function faltantes(esperados: MaterialEsperado[]): MaterialEsperado[] {
  return esperados.filter((e) => e.esperado > e.stock)
}
