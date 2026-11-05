import { describe, expect, it } from 'vitest'
import type { Cotizacion } from '@/features/compras/types/compras.types'
import { historialPrecio, ultimasPorProveedor } from './comparar'

const cot = (id: string, proveedor: string, fecha: string, unitario: number, material = 'm1') =>
  ({
    id,
    fecha,
    precio_millar: unitario * 1000,
    precio_unitario: unitario,
    evidencia_path: null,
    proveedor: { id: proveedor, razon_social: proveedor.toUpperCase() },
    material: { id: material, codigo: 'X', nombre: 'X', unidad: 'u' },
  }) satisfies Cotizacion

const DATOS = [
  cot('1', 'a', '2026-10-01', 0.05),
  cot('2', 'a', '2026-11-01', 0.048),
  cot('3', 'b', '2026-10-15', 0.045),
  cot('4', 'c', '2026-10-20', 0.01, 'm2'),
]

describe('comparar cotizaciones (CUS-06)', () => {
  it('toma la última de cada proveedor y ordena por precio unitario', () => {
    expect(ultimasPorProveedor(DATOS, 'm1').map((c) => c.id)).toEqual(['3', '2'])
  })

  it('arma una línea por proveedor con los puntos en orden de fecha', () => {
    const { series, puntos } = historialPrecio(DATOS, 'm1')
    expect(series.map((s) => s.id)).toEqual(['b', 'a'])
    expect(puntos).toEqual([
      { fecha: '2026-10-01', a: 0.05 },
      { fecha: '2026-10-15', b: 0.045 },
      { fecha: '2026-11-01', a: 0.048 },
    ])
  })
})
