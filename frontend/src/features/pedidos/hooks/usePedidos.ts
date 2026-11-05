import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  cancelarPedido,
  confirmarPedido,
  guardarBorrador,
  listarPedidos,
  obtenerPedido,
  suscribirPedidos,
} from '@/features/pedidos/services/pedidos.service'
import type { PedidoForm } from '@/features/pedidos/types/pedidos.schemas'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function usePedidos() {
  return useQuery({ queryKey: qk.pedidos.lista(), queryFn: listarPedidos })
}

/** CUS-22: un borrador que llega por WhatsApp aparece sin recargar. */
export function usePedidosRealtime() {
  const queryClient = useQueryClient()
  useEffect(
    () => suscribirPedidos(() => void queryClient.invalidateQueries({ queryKey: qk.pedidos.all })),
    [queryClient],
  )
}

export function usePedido(id: string) {
  return useQuery({
    queryKey: qk.pedidos.detalle(id),
    queryFn: () => obtenerPedido(id),
    enabled: Boolean(id),
  })
}

/** Lo que cambia reservas, stock o estados refresca inventario, pedidos y comandas. */
export function refrescarPedidos(queryClient: QueryClient) {
  return Promise.all(
    [qk.inventario.all, qk.pedidos.all, qk.comandas.all, qk.clientes.all].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  )
}

export function useGuardarBorrador() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, id }: { datos: PedidoForm; id?: string }) => guardarBorrador(datos, id),
    onSuccess: () => refrescarPedidos(queryClient),
    onError: (error) => toast.error(error.message),
  })
}

export function useConfirmarPedido() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: confirmarPedido,
    onSuccess: (r) => {
      toast.exito(
        r.faltantes.length
          ? `${r.pedido.codigo} confirmado; requiere producción.`
          : `${r.pedido.codigo} confirmado y reservado.`,
      )
      return refrescarPedidos(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useCancelarPedido() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, motivo }: { id: string; motivo: string }) => cancelarPedido(id, motivo),
    onSuccess: (p) => {
      toast.exito(`${p.codigo} cancelado; se liberó lo reservado.`)
      return refrescarPedidos(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}
