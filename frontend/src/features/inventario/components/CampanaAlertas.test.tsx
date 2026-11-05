import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { marcarAlertasLeidas } from '@/features/inventario/services/movimientos.service'
import { CampanaAlertas } from './CampanaAlertas'

vi.mock('@/features/inventario/services/movimientos.service', () => ({
  listarAlertasNoLeidas: vi.fn().mockResolvedValue([
    {
      id: 'a1',
      tipo: 'STOCK_MINIMO',
      ref_id: 'm1',
      mensaje: 'Pegamento blanco está bajo su mínimo: quedan 4 kg (mínimo 5).',
      leida: false,
      creado_en: '2026-11-05T15:00:00Z',
    },
  ]),
  marcarAlertasLeidas: vi.fn().mockResolvedValue(undefined),
}))

describe('CampanaAlertas', () => {
  it('BR-012: muestra el contador y marca la alerta como leída', async () => {
    const user = userEvent.setup()
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CampanaAlertas />
      </QueryClientProvider>,
    )
    const campana = await screen.findByRole('button', { name: 'Notificaciones: 1 sin leer' })
    await user.click(campana)
    expect(screen.getByText(/Pegamento blanco está bajo su mínimo/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Marcar como leída' }))
    expect(vi.mocked(marcarAlertasLeidas).mock.calls[0]?.[0]).toEqual(['a1'])
  })
})
