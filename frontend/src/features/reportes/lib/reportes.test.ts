import { describe, expect, it } from 'vitest'
import { estimadoDelMes, serieDemanda } from '@/features/reportes/lib/demanda'
import { filasInvalidas } from '@/features/reportes/lib/importacion'
import { errorDeFiltros, mesEnCurso } from '@/features/reportes/lib/periodos'
import { formatValor } from '@/features/reportes/lib/valores'
import { ApiError } from '@/shared/lib/api'

describe('periodos', () => {
  it('por defecto, el mes en curso hasta hoy', () => {
    expect(mesEnCurso('2026-11-09')).toEqual({ desde: '2026-11-01', hasta: '2026-11-09' })
  })

  it('valida el orden de las fechas y la comparación completa', () => {
    expect(errorDeFiltros({ desde: '2026-11-02', hasta: '2026-11-01' })).toMatch(/posterior/)
    expect(
      errorDeFiltros({
        desde: '2026-11-01',
        hasta: '2026-11-02',
        compararDesde: '2026-10-01',
        compararHasta: '',
      }),
    ).toMatch(/dos fechas/)
    expect(errorDeFiltros({ desde: '2026-11-01', hasta: '2026-11-02' })).toBeNull()
  })
})

describe('demanda', () => {
  const demanda = {
    producto_id: 'p',
    producto: 'Caja',
    historico: [
      { mes: '2026-08', venta: 100 },
      { mes: '2026-09', venta: 120 },
      { mes: '2026-10', venta: 140 },
    ],
    estimado: [{ mes: '2026-11', venta: 120 }],
    meta: 150,
  }

  it('BR-031: el mes en curso solo tiene estimado y va al final', () => {
    const serie = serieDemanda(demanda)
    expect(serie.map((p) => [p.mes, p.real, p.estimado])).toEqual([
      ['2026-08', 100, null],
      ['2026-09', 120, null],
      ['2026-10', 140, null],
      ['2026-11', null, 120],
    ])
    expect(serie[3]?.etiqueta).toBe('nov 2026')
    expect(estimadoDelMes(demanda)).toEqual({ mes: '2026-11', venta: 120 })
  })
})

describe('importación', () => {
  it('BR-030: lee las filas inválidas de un 422 IMPORTACION_INVALIDA', () => {
    const error = new ApiError('IMPORTACION_INVALIDA', 'x', 422, {
      total_invalidas: 3,
      filas_invalidas: [{ fila: 4, motivo: 'La cantidad debe ser mayor a 0.' }],
    })
    expect(filasInvalidas(error)).toEqual({
      total: 3,
      filas: [{ fila: 4, motivo: 'La cantidad debe ser mayor a 0.' }],
    })
    expect(filasInvalidas(new ApiError('SIN_PERMISO', 'x', 403))).toBeNull()
  })
})

describe('formatValor', () => {
  it('formatea según lo que declara la columna', () => {
    expect(formatValor(1250, 'soles')).toBe('S/\u00a01,250.00')
    expect(formatValor(2.5, 'numero')).toBe('2.5')
    expect(formatValor(null, 'numero')).toBe('—')
    expect(formatValor('MATERIAL', 'texto')).toBe('Material')
  })
})
