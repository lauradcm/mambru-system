import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { qk } from '@/shared/lib/query-keys'
import { useRegistrarMovimiento } from './useMovimientos'

vi.mock('@/features/inventario/services/movimientos.service', () => ({
  listarMovimientos: vi.fn(),
  registrarMovimiento: vi.fn().mockResolvedValue({ id: 'm1' }),
}))

describe('useRegistrarMovimiento', () => {
  it('BR-012: al registrar invalida el stock, el historial y las alertas', async () => {
    const queryClient = new QueryClient()
    const invalidar = vi.spyOn(queryClient, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useRegistrarMovimiento(), { wrapper })

    await act(() =>
      result.current.mutateAsync({
        tipoItem: 'MATERIAL',
        itemId: 'x',
        datos: { tipo: 'SALIDA', cantidad: 1, motivo: '' },
      }),
    )

    const claves = invalidar.mock.calls.map(([f]) => f?.queryKey)
    expect(claves).toEqual([
      qk.inventario.materiales(),
      qk.inventario.movimientos(),
      qk.inventario.alertas(),
    ])
  })
})
