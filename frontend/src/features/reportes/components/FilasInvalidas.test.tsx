import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FilasInvalidas } from './FilasInvalidas'

describe('FilasInvalidas', () => {
  it('BR-030: dice que no se importó nada y muestra número y motivo de cada fila', () => {
    render(
      <FilasInvalidas
        total={250}
        filas={[
          { fila: 3, motivo: 'El producto «X» no existe.' },
          { fila: 7, motivo: 'La fecha 01/01/2099 es futura.' },
        ]}
      />,
    )
    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('No se importó ninguna venta: hay 250 filas con errores')
    const items = within(alerta).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Fila 3El producto «X» no existe.')
    expect(items[1]).toHaveTextContent('Fila 7')
    expect(alerta).toHaveTextContent('Se muestran las primeras 2 de 250.')
  })
})
