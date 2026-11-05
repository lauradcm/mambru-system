import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  cambiarEstadoComanda,
  listarTablero,
  suscribirComandas,
} from '@/features/comandas/services/comandas.service'
import type { ComandaTablero, EventoComanda } from '@/features/comandas/types/comandas.types'
import type { EstadoComanda } from '@/features/pedidos'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useTablero() {
  return useQuery({ queryKey: qk.comandas.tablero(), queryFn: listarTablero })
}

/** Aplica un evento de Realtime a la caché: un UPDATE mueve la tarjeta sin pedir nada; una
 * comanda nueva (o borrada) necesita sus datos del pedido, así que se vuelve a leer. */
export function aplicarEvento(queryClient: QueryClient, evento: EventoComanda) {
  if (evento.tipo !== 'UPDATE') {
    void queryClient.invalidateQueries({ queryKey: qk.comandas.tablero() })
    return
  }
  const { fila } = evento
  const conocida = queryClient
    .getQueryData<ComandaTablero[]>(qk.comandas.tablero())
    ?.some((c) => c.id === fila.id)
  if (!conocida) {
    void queryClient.invalidateQueries({ queryKey: qk.comandas.tablero() })
    return
  }
  queryClient.setQueryData<ComandaTablero[]>(qk.comandas.tablero(), (actual) =>
    actual
      ?.map((c) => (c.id === fila.id ? { ...c, ...fila } : c))
      .filter((c) => c.estado !== 'CANCELADA'),
  )
  // El pedido (estado, entrega) también cambió: se refrescan sus vistas.
  void queryClient.invalidateQueries({ queryKey: qk.pedidos.all })
}

/** Criterio 3: el tablero se actualiza solo (sin recargar ni hacer polling). */
export function useComandasRealtime() {
  const queryClient = useQueryClient()
  useEffect(() => suscribirComandas((evento) => aplicarEvento(queryClient, evento)), [queryClient])
}

export function useMoverComanda() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: EstadoComanda; codigo: string }) =>
      cambiarEstadoComanda(id, estado),
    onSuccess: (_, { codigo, estado }) => {
      toast.exito(
        estado === 'LISTA' ? `${codigo} está lista para entregar.` : `${codigo} en alistamiento.`,
      )
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.comandas.all }),
        queryClient.invalidateQueries({ queryKey: qk.pedidos.all }),
        queryClient.invalidateQueries({ queryKey: qk.inventario.all }),
      ])
    },
    onError: (error) => toast.error(error.message),
  })
}
