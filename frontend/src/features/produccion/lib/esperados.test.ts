import { describe, expect, it } from 'vitest'
import type { Material, RecetaItem } from '@/features/inventario'
import { calcularEsperados, faltantes } from './esperados'

const receta = [
  {
    producto_id: 'p',
    material_id: 'h',
    cantidad_por_unidad: 2,
    material: { codigo: 'H', nombre: 'Hojas', unidad: 'hoja' },
  },
  {
    producto_id: 'p',
    material_id: 'c',
    cantidad_por_unidad: 0.015,
    material: { codigo: 'C', nombre: 'Cola', unidad: 'kg' },
  },
] satisfies RecetaItem[]
const materiales = [
  { id: 'h', stock_actual: 500 },
  { id: 'c', stock_actual: 1 },
] as Material[]

describe('BR-014: vista previa de materiales esperados', () => {
  it('un lote de 100 con receta de 2 hojas espera 200 hojas', () => {
    const esperados = calcularEsperados(receta, materiales, 100)
    expect(esperados.map((e) => [e.nombre, e.esperado, e.stock])).toEqual([
      ['Hojas', 200, 500],
      ['Cola', 1.5, 1],
    ])
    expect(faltantes(esperados).map((e) => e.nombre)).toEqual(['Cola'])
  })
})
