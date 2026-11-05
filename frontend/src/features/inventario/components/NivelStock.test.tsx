import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NivelStock } from './NivelStock'

describe('NivelStock', () => {
  it.each([
    [4, 5, 'danger', 'Bajo el mínimo', 'bg-danger'],
    [170, 150, 'warning', 'Cerca del mínimo', 'bg-warning'],
    [900, 200, 'success', 'Suficiente', 'bg-success'],
  ] as const)('stock %d con mínimo %d usa %s', (stock, minimo, nivel, texto, relleno) => {
    const { container } = render(<NivelStock stock={stock} minimo={minimo} unidad="kg" />)
    expect(container.firstElementChild).toHaveAttribute('data-nivel', nivel)
    expect(screen.getByText(texto)).toBeInTheDocument()
    expect(container.querySelector(`.${relleno}`)).not.toBeNull()
  })
})
