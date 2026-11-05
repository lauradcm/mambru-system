import { describe, expect, it } from 'vitest'
import { nivelStock, porcentajeBarra } from './nivel'

describe('nivelStock (BR-012)', () => {
  it.each([
    [4, 5, 'danger'],
    [0, 1, 'danger'],
    [5, 5, 'warning'],
    [6, 5, 'warning'],
    [6.01, 5, 'success'],
    [170, 150, 'warning'],
    [181, 150, 'success'],
    [0, 0, 'success'],
    [10, 0, 'success'],
  ] as const)('stock %d con mínimo %d → %s', (stock, minimo, esperado) => {
    expect(nivelStock(stock, minimo)).toBe(esperado)
  })
})

describe('porcentajeBarra', () => {
  it('ubica el mínimo en la mitad y no pasa de 100', () => {
    expect(porcentajeBarra(5, 10)).toBe(25)
    expect(porcentajeBarra(10, 10)).toBe(50)
    expect(porcentajeBarra(50, 10)).toBe(100)
    expect(porcentajeBarra(3, 0)).toBe(100)
  })
})
