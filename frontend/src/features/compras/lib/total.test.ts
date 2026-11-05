import { describe, expect, it } from 'vitest'
import { subtotal, totalCompra } from './total'

describe('BR-029: vista previa del total de la compra', () => {
  it('suma cantidad × precio y redondea a céntimos', () => {
    const lineas = [
      { cantidad: '100', precio_unitario: '0.045' },
      { cantidad: '3', precio_unitario: '1,2345' },
    ]
    expect(totalCompra(lineas)).toBe(8.2)
  })

  it('una fila incompleta no suma', () => {
    expect(subtotal({ cantidad: '', precio_unitario: '2' })).toBe(0)
    expect(totalCompra([{ cantidad: 'x', precio_unitario: '1' }])).toBe(0)
  })
})
