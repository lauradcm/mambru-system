import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ClienteForm } from './ClienteForm'

function renderForm(esAdmin: boolean) {
  const onGuardar = vi.fn()
  render(
    <ClienteForm esAdmin={esAdmin} guardando={false} onGuardar={onGuardar} onCancelar={vi.fn()} />,
  )
  return { onGuardar, user: userEvent.setup() }
}

describe('ClienteForm', () => {
  it('BR-020: el Trabajador no ve el selector de clasificación', () => {
    renderForm(false)
    expect(screen.queryByLabelText('Clasificación')).toBeNull()
  })

  it('BR-020: el Administrador sí lo ve', () => {
    renderForm(true)
    expect(screen.getByLabelText('Clasificación')).toBeInTheDocument()
  })

  it('guarda el celular como +51XXXXXXXXX y rechaza uno inválido', async () => {
    const { user, onGuardar } = renderForm(false)
    await user.type(screen.getByLabelText('Nombre o razón social'), 'Bodega Rosa')
    await user.type(screen.getByLabelText('Celular'), '12345')
    await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
    expect(await screen.findByText('Celular de 9 dígitos que empiece con 9.')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Celular'))
    await user.type(screen.getByLabelText('Celular'), '987 654 321')
    await user.click(screen.getByRole('button', { name: 'Registrar cliente' }))
    await vi.waitFor(() => expect(onGuardar).toHaveBeenCalled())
    expect(onGuardar.mock.calls[0]?.[0]).toMatchObject({
      telefono: '+51987654321',
      tipo: 'MINORISTA',
    })
  })
})
