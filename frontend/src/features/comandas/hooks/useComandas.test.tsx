import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { suscribirComandas } from '@/features/comandas/services/comandas.service'
import type { ComandaTablero, EventoComanda } from '@/features/comandas/types/comandas.types'
import { qk } from '@/shared/lib/query-keys'
import { useComandasRealtime } from './useComandas'

const desuscribir = vi.fn()
vi.mock('@/features/comandas/services/comandas.service', () => ({
  listarTablero: vi.fn(),
  cambiarEstadoComanda: vi.fn(),
  suscribirComandas: vi.fn(() => desuscribir),
}))

const comanda = (id: string, estado: ComandaTablero['estado']): ComandaTablero => ({
  id,
  estado,
  prioridad: 0,
  actualizado_en: '2026-11-05T10:00:00Z',
  pedido: {
    id: `p-${id}`,
    codigo: `PED-${id}`,
    tipo_entrega: 'INMEDIATA',
    fecha_entrega: null,
    creado_en: '',
    cliente: null,
    items: [],
  },
})

function montar() {
  const queryClient = new QueryClient()
  queryClient.setQueryData(qk.comandas.tablero(), [
    comanda('1', 'PENDIENTE'),
    comanda('2', 'LISTA'),
  ])
  const invalidar = vi.spyOn(queryClient, 'invalidateQueries')
  const envoltura = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { unmount } = renderHook(() => useComandasRealtime(), { wrapper: envoltura })
  const emitir = vi.mocked(suscribirComandas).mock.calls.at(-1)?.[0] as (e: EventoComanda) => void
  return { queryClient, invalidar, emitir, unmount }
}

describe('useComandasRealtime (criterio 3)', () => {
  it('un UPDATE mueve la tarjeta en la caché sin volver a pedir el tablero', () => {
    const { queryClient, invalidar, emitir } = montar()
    act(() =>
      emitir({
        tipo: 'UPDATE',
        fila: { id: '1', estado: 'EN_ALISTAMIENTO', prioridad: 0, actualizado_en: 'x' },
      }),
    )
    const tablero = queryClient.getQueryData<ComandaTablero[]>(qk.comandas.tablero())
    expect(tablero?.find((c) => c.id === '1')?.estado).toBe('EN_ALISTAMIENTO')
    expect(invalidar).not.toHaveBeenCalledWith({ queryKey: qk.comandas.tablero() })
  })

  it('una comanda cancelada sale del tablero', () => {
    const { queryClient, emitir } = montar()
    act(() =>
      emitir({
        tipo: 'UPDATE',
        fila: { id: '2', estado: 'CANCELADA', prioridad: 0, actualizado_en: 'x' },
      }),
    )
    expect(
      queryClient.getQueryData<ComandaTablero[]>(qk.comandas.tablero())?.map((c) => c.id),
    ).toEqual(['1'])
  })

  it('una comanda nueva vuelve a leer el tablero (necesita los datos del pedido)', () => {
    const { invalidar, emitir } = montar()
    act(() => emitir({ tipo: 'INSERT' }))
    expect(invalidar).toHaveBeenCalledWith({ queryKey: qk.comandas.tablero() })
  })

  it('al desmontar se cierra el canal', () => {
    const { unmount } = montar()
    unmount()
    expect(desuscribir).toHaveBeenCalled()
  })
})
