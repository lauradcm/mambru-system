import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { suscribirPedidos } from '@/features/pedidos/services/pedidos.service'
import { qk } from '@/shared/lib/query-keys'
import { usePedidosRealtime } from './usePedidos'

const desuscribir = vi.fn()
vi.mock('@/features/pedidos/services/pedidos.service', () => ({
  suscribirPedidos: vi.fn(() => desuscribir),
}))

describe('usePedidosRealtime', () => {
  it('CUS-22: un pedido nuevo o cambiado refresca la lista y se desuscribe al salir', () => {
    const queryClient = new QueryClient()
    const invalidar = vi.spyOn(queryClient, 'invalidateQueries')
    const envoltura = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { unmount } = renderHook(() => usePedidosRealtime(), { wrapper: envoltura })
    const alCambiar = vi.mocked(suscribirPedidos).mock.calls[0]?.[0]
    alCambiar?.()
    expect(invalidar).toHaveBeenCalledWith({ queryKey: qk.pedidos.all })
    unmount()
    expect(desuscribir).toHaveBeenCalled()
  })
})
