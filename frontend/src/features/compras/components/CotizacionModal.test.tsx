import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { registrarCotizacion } from '@/features/compras/services/cotizaciones.service'
import { CotizacionModal } from './CotizacionModal'

vi.mock('@/features/compras/services/cotizaciones.service', () => ({
  listarCotizaciones: vi.fn().mockResolvedValue([]),
  registrarCotizacion: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('@/features/compras/services/proveedores.service', () => ({
  listarProveedores: vi
    .fn()
    .mockResolvedValue([
      { id: 'p1', razon_social: 'Papelera Andina S.A.C.', activo: true, materiales: ['m1'] },
    ]),
}))
vi.mock('@/features/inventario', () => ({
  useMateriales: () => ({
    data: [{ id: 'm1', nombre: 'Hojas bond A4 75 g', unidad: 'hoja', activo: true }],
  }),
}))

function renderModal() {
  const onCerrar = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CotizacionModal abierto onCerrar={onCerrar} />
    </QueryClientProvider>,
  )
  return { onCerrar, user: userEvent.setup() }
}

describe('CotizacionModal', () => {
  it('BR-006: S/ 45.00 por millar muestra S/ 0.0450 por unidad mientras se escribe', async () => {
    const { user } = renderModal()
    const unitario = screen.getByText('Precio unitario').parentElement
    expect(unitario).toHaveTextContent('—')
    await user.type(screen.getByLabelText('Precio por millar (S/)'), '45.00')
    expect(unitario).toHaveTextContent(/S\/\s0\.0450/)
  })

  it('BR-006: el precio unitario no se envía; lo calcula la base', async () => {
    const { user, onCerrar } = renderModal()
    await user.selectOptions(
      await screen.findByLabelText('Proveedor'),
      await screen.findByRole('option', { name: 'Papelera Andina S.A.C.' }),
    )
    await user.selectOptions(screen.getByLabelText('Material'), 'm1')
    await user.type(screen.getByLabelText('Precio por millar (S/)'), '45')
    await user.click(screen.getByRole('button', { name: 'Registrar cotización' }))

    await vi.waitFor(() => expect(onCerrar).toHaveBeenCalled())
    const [datos, evidencia] = vi.mocked(registrarCotizacion).mock.calls[0] ?? []
    expect(datos).toEqual(
      expect.objectContaining({ proveedor_id: 'p1', material_id: 'm1', precio_millar: 45 }),
    )
    expect(datos).not.toHaveProperty('precio_unitario')
    expect(evidencia).toBeUndefined()
  })
})
