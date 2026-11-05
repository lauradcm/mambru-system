import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { refrescarPedidos } from '@/features/pedidos/hooks/usePedidos'
import {
  obtenerComprobante,
  registrarDevolucion,
  registrarEntrega,
  registrarPago,
} from '@/features/pedidos/services/ventas.service'
import type { DestinoDevolucion, MedioPago } from '@/features/pedidos/types/pedidos.types'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useRegistrarEntrega(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (items?: { producto_id: string; cantidad: number }[]) =>
      registrarEntrega(id, items),
    onSuccess: (r) => {
      toast.exito(
        r.pedido.estado === 'ENTREGADO'
          ? `${r.pedido.codigo} entregado.`
          : `Entrega parcial registrada; ${r.pedido.codigo} sigue pendiente.`,
      )
      return refrescarPedidos(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRegistrarPago(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ monto, medio }: { monto: number; medio: MedioPago }) =>
      registrarPago(id, monto, medio),
    onSuccess: (r) => {
      toast.exito(`Pago registrado: comprobante ${r.comprobante.numero}.`)
      return refrescarPedidos(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRegistrarDevolucion(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (d: {
      motivo: string
      items: { producto_id: string; cantidad: number; destino: DestinoDevolucion }[]
    }) => registrarDevolucion(id, d.motivo, d.items),
    onSuccess: () => {
      toast.exito('Devolución registrada.')
      return refrescarPedidos(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useComprobante(pedidoId: string, pagoId: string) {
  return useQuery({
    queryKey: qk.pedidos.comprobante(pedidoId, pagoId),
    queryFn: () => obtenerComprobante(pedidoId, pagoId),
  })
}
