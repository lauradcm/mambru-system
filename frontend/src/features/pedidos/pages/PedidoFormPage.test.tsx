import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PedidoFormPage } from './PedidoFormPage'

vi.mock('@/features/inventario', () => ({
  useProductos: () => ({
    data: [
      { id: 'p1', nombre: 'Bolsa kraft', precio_venta: 1.2, stock_disponible: 120, activo: true },
      { id: 'p2', nombre: 'Caja de regalo', precio_venta: 3.5, stock_disponible: 10, activo: true },
    ],
  }),
}))
vi.mock('@/features/clientes', () => ({
  useClientes: () => ({ data: [] }),
  ClienteModal: () => null,
  TipoClienteBadge: () => null,
  formatTelefono: (t: string) => t,
}))
vi.mock('@/features/pedidos/services/pedidos.service', () => ({
  obtenerPedido: vi.fn(),
  guardarBorrador: vi.fn(),
  confirmarPedido: vi.fn(),
}))

function renderForm() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <PedidoFormPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

describe('PedidoFormPage', () => {
  it('muestra la disponibilidad y el total en vivo', async () => {
    const user = renderForm()
    const total = screen.getByText('Total').parentElement as HTMLElement
    expect(total).toHaveTextContent('S/ 0.00')

    await user.selectOptions(screen.getByLabelText('Producto 1'), 'p1')
    await user.type(screen.getByLabelText('Cantidad (unid.)'), '100')
    expect(screen.getByText('Disponible: 120')).toBeInTheDocument()
    expect(total).toHaveTextContent('S/ 120.00')

    await user.click(screen.getByRole('button', { name: 'Agregar producto' }))
    await user.selectOptions(screen.getByLabelText('Producto 2'), 'p2')
    await user.type(screen.getAllByLabelText('Cantidad (unid.)')[1] as HTMLElement, '40')
    expect(screen.getByText('Faltan 30, requiere producción')).toBeInTheDocument()
    expect(total).toHaveTextContent('S/ 260.00')
  })

  it('para confirmar pide un cliente', async () => {
    const user = renderForm()
    await user.selectOptions(screen.getByLabelText('Producto 1'), 'p1')
    await user.type(screen.getByLabelText('Cantidad (unid.)'), '1')
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(await screen.findByText('Para confirmar, elige un cliente.')).toBeInTheDocument()
  })
})
