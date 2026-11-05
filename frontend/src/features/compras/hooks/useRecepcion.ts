import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listarPendientes, registrarRecepcion } from '@/features/compras/services/recepcion.service'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useComprasPendientes() {
  return useQuery({ queryKey: qk.compras.pendientes(), queryFn: listarPendientes })
}

interface Variables {
  compraId: string
  codigo: string
  items: { material_id: string; cantidad: number }[]
  confirmarExceso: boolean
}

/** BR-008: la recepción sube el stock; se refrescan inventario (stock y movimientos) y compras. */
export function useRegistrarRecepcion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ compraId, items, confirmarExceso }: Variables) =>
      registrarRecepcion(compraId, items, confirmarExceso),
    onSuccess: (res, { codigo }) => {
      toast.exito(
        res.estado_compra === 'RECIBIDA'
          ? `${codigo} quedó recibida por completo.`
          : `Se registró la recepción. ${codigo} quedó como Parcial.`,
      )
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.inventario.all }),
        queryClient.invalidateQueries({ queryKey: qk.compras.all }),
      ])
    },
    onError: (error) => toast.error(error.message),
  })
}
