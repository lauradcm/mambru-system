import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registrarMovimiento } from '@/features/inventario/services/movimientos.service'
import type { ItemMovimiento } from '@/features/inventario/types/item-movimiento'
import { MovimientoModal } from './MovimientoModal'

vi.mock('@/features/inventario/services/movimientos.service', () => ({
  listarMovimientos: vi.fn(),
  registrarMovimiento: vi.fn().mockResolvedValue({ id: 'm1' }),
}))

const ITEM: ItemMovimiento = {
  tipoItem: 'MATERIAL',
  id: 'mat-1',
  nombre: 'Pegamento blanco',
  unidad: 'kg',
  stockActual: 10,
  disponible: 10,
}

function renderModal() {
  const onCerrar = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MovimientoModal item={ITEM} onCerrar={onCerrar} />
    </QueryClientProvider>,
  )
  return { onCerrar, user: userEvent.setup() }
}

describe('MovimientoModal', () => {
  beforeEach(() => vi.mocked(registrarMovimiento).mockClear())

  it('BR-010: un ajuste sin motivo no se envía', async () => {
    const { user } = renderModal()
    await user.click(screen.getByLabelText('Ajuste'))
    await user.type(screen.getByLabelText('Stock contado (kg)'), '7')
    await user.click(screen.getByRole('button', { name: 'Registrar' }))

    expect(await screen.findByText('El motivo es obligatorio.')).toBeInTheDocument()
    expect(registrarMovimiento).not.toHaveBeenCalled()
  })

  it('BR-010: con motivo, el ajuste se registra con el conteo físico', async () => {
    const { user, onCerrar } = renderModal()
    await user.click(screen.getByLabelText('Ajuste'))
    await user.type(screen.getByLabelText('Stock contado (kg)'), '7,5')
    await user.type(screen.getByLabelText('Motivo (obligatorio)'), 'Conteo físico')
    await user.click(screen.getByRole('button', { name: 'Registrar' }))

    await vi.waitFor(() => expect(onCerrar).toHaveBeenCalled())
    expect(registrarMovimiento).toHaveBeenCalledWith('MATERIAL', 'mat-1', {
      tipo: 'AJUSTE',
      cantidad: 7.5,
      motivo: 'Conteo físico',
    })
  })

  it('una entrada no exige motivo pero sí cantidad mayor que cero', async () => {
    const { user } = renderModal()
    await user.type(screen.getByLabelText('Cantidad (kg)'), '0')
    await user.click(screen.getByRole('button', { name: 'Registrar' }))
    expect(await screen.findByText('Debe ser mayor que cero.')).toBeInTheDocument()
    expect(screen.queryByText('El motivo es obligatorio.')).toBeNull()
    expect(registrarMovimiento).not.toHaveBeenCalled()
  })
})
