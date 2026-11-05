import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { MaterialEsperado } from '@/features/produccion/types/produccion.types'
import { PasoMateriales } from './PasoMateriales'

const hojas: MaterialEsperado = {
  material_id: 'h',
  nombre: 'Hojas',
  unidad: 'hoja',
  esperado: 200,
  stock: 500,
}
const cola: MaterialEsperado = {
  material_id: 'c',
  nombre: 'Cola',
  unidad: 'kg',
  esperado: 1.5,
  stock: 1,
}

describe('PasoMateriales (paso 3 de Nuevo lote)', () => {
  it('BR-014: avisa los faltantes sin impedir seguir', () => {
    render(<PasoMateriales esperados={[hojas, cola]} />)
    const aviso = screen.getByRole('alert')
    expect(aviso).toHaveTextContent('Faltan materiales')
    expect(aviso).toHaveTextContent('Cola: faltan 0.5 kg')
    expect(aviso).not.toHaveTextContent('Hojas')
    expect(screen.getByRole('list', { name: 'Materiales esperados' })).toHaveTextContent('200 hoja')
  })

  it('sin faltantes no muestra aviso', () => {
    render(<PasoMateriales esperados={[hojas]} />)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
