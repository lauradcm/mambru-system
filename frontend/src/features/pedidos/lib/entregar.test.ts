import { describe, expect, it } from 'vitest'
import type { PedidoItem } from '@/features/pedidos/types/pedidos.types'
import { armarEntrega } from './entregar'

const item = (id: string, cantidad: number, entregada = 0): PedidoItem => ({
  id,
  producto_id: id,
  cantidad,
  precio_unitario: 1,
  cantidad_reservada: cantidad,
  cantidad_entregada: entregada,
  producto: { nombre: id },
})

describe('BR-025: armar la entrega', () => {
  const items = [item('a', 10), item('b', 5, 2)]

  it('todo lo pendiente = entrega total (sin ítems)', () => {
    expect(armarEntrega(items, { a: '10', b: '3' })).toEqual({
      valido: true,
      total: true,
      items: undefined,
    })
  })

  it('menos de lo pendiente = parcial con los ítems elegidos', () => {
    expect(armarEntrega(items, { a: '4', b: '0' })).toEqual({
      valido: true,
      total: false,
      items: [{ producto_id: 'a', cantidad: 4 }],
    })
  })

  it('más de lo pendiente o nada no es válido', () => {
    expect(armarEntrega(items, { a: '11', b: '3' }).valido).toBe(false)
    expect(armarEntrega(items, { a: '0', b: '0' }).valido).toBe(false)
  })
})
