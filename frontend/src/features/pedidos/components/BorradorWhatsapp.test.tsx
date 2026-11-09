import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { PedidoDetalle } from '@/features/pedidos/types/pedidos.types'
import { BorradorWhatsapp } from './BorradorWhatsapp'
import { lineasMensaje } from './MensajeWhatsapp'

vi.mock('@/features/clientes', () => ({
  formatTelefono: (t: string | null) => t ?? '—',
  ClienteModal: ({
    abierto,
    telefono,
    onCreado,
  }: {
    abierto: boolean
    telefono?: string
    onCreado: (c: { id: string }) => void
  }) =>
    abierto ? (
      <button type="button" onClick={() => onCreado({ id: 'c-nuevo' })}>
        Guardar cliente {telefono}
      </button>
    ) : null,
}))

const borrador = {
  texto_original: '[09:15] hola\n[09:16] quiero 50 cajas',
  mensajes: [{ telefono: '+51987654321' }],
} as PedidoDetalle

function montar(clienteId = '') {
  const onCliente = vi.fn()
  render(
    <BorradorWhatsapp pedido={borrador} clienteId={clienteId} onCliente={onCliente}>
      <p>Formulario</p>
    </BorradorWhatsapp>,
  )
  return { onCliente, user: userEvent.setup() }
}

describe('BorradorWhatsapp', () => {
  it('muestra el mensaje original con su hora junto al formulario', () => {
    montar('c1')
    expect(screen.getByText('quiero 50 cajas')).toBeInTheDocument()
    expect(screen.getByText('09:16')).toBeInTheDocument()
    expect(screen.getByText('+51987654321')).toBeInTheDocument()
    expect(screen.getByText('Formulario')).toBeInTheDocument()
    expect(screen.queryByText('Número no registrado')).not.toBeInTheDocument()
  })

  it('BR-021: sin cliente ofrece registrarlo con el número precargado y lo asigna', async () => {
    const { onCliente, user } = montar()
    expect(screen.getByText('Número no registrado')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Registrar cliente/ }))
    await user.click(screen.getByRole('button', { name: 'Guardar cliente +51987654321' }))
    expect(onCliente).toHaveBeenCalledWith('c-nuevo')
  })

  it('un pedido manual muestra solo el formulario', () => {
    render(
      <BorradorWhatsapp pedido={null} clienteId="" onCliente={vi.fn()}>
        <p>Formulario</p>
      </BorradorWhatsapp>,
    )
    expect(screen.queryByText('Mensaje de WhatsApp')).not.toBeInTheDocument()
  })

  it('separa las líneas con hora', () => {
    expect(lineasMensaje('[07:00] [audio]\nsin hora')).toEqual([
      { hora: '07:00', texto: '[audio]' },
      { hora: null, texto: 'sin hora' },
    ])
  })
})
