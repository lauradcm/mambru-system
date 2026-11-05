import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { InicioPage } from '@/features/sistema/pages/InicioPage'

vi.mock('@/features/sistema/services/sistema.service', () => ({
  supabaseDisponible: false,
  obtenerHealth: vi.fn().mockResolvedValue({ ok: true }),
  obtenerVersionDb: vi.fn(),
}))

function renderizar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <InicioPage />
    </QueryClientProvider>,
  )
}

describe('InicioPage (prueba de humo)', () => {
  it('muestra la API en línea y avisa si Supabase no está configurado', async () => {
    renderizar()
    expect(screen.getByRole('img', { name: 'Mambrú' })).toBeInTheDocument()
    expect(await screen.findByText('En línea')).toBeInTheDocument()
    expect(screen.getByText('Supabase no configurado')).toBeInTheDocument()
  })
})
