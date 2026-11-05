import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registrarProduccion } from '@/features/produccion/services/lotes.service'
import { ProduccionForm } from './ProduccionForm'

vi.mock('@/features/produccion/services/lotes.service', () => ({
  registrarProduccion: vi.fn().mockResolvedValue({ id: 'l1' }),
}))

function renderForm() {
  const onMerma = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProduccionForm loteId="l1" planificada={100} onMerma={onMerma} />
    </QueryClientProvider>,
  )
  const diferencia = screen.getByText('Diferencia').parentElement as HTMLElement
  return {
    onMerma,
    user: userEvent.setup(),
    diferencia,
    campo: screen.getByLabelText('Cantidad elaborada (unid.)'),
  }
}

describe('ProduccionForm', () => {
  beforeEach(() => vi.mocked(registrarProduccion).mockClear())

  it('BR-016: muestra la diferencia en vivo y pide la causa solo si se elaboró menos', async () => {
    const { user, diferencia, campo } = renderForm()
    expect(screen.queryByLabelText('Causa')).toBeNull()
    await user.type(campo, '95')
    expect(diferencia).toHaveTextContent('Faltan 5')
    expect(screen.getByLabelText('Causa')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar merma' })).toBeInTheDocument()

    await user.clear(campo)
    await user.type(campo, '100')
    expect(diferencia).toHaveTextContent('Sin diferencia')
    expect(screen.queryByLabelText('Causa')).toBeNull()
  })

  it('BR-016: sin causa no se envía; con causa se registra', async () => {
    const { user, campo } = renderForm()
    await user.type(campo, '95')
    await user.click(screen.getByRole('button', { name: 'Registrar producción' }))
    expect(await screen.findByText('Indica por qué se elaboró menos.')).toBeInTheDocument()
    expect(registrarProduccion).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Causa'), '5 bolsas mal pegadas')
    await user.click(screen.getByRole('button', { name: 'Registrar producción' }))
    await vi.waitFor(() =>
      expect(registrarProduccion).toHaveBeenCalledWith('l1', {
        cantidad_producida: 95,
        causa_diferencia: '5 bolsas mal pegadas',
      }),
    )
  })
})
