import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  listarCompras,
  obtenerCompra,
  registrarCompra,
} from '@/features/compras/services/compras.service'
import type { CompraForm } from '@/features/compras/types/compras.schemas'
import type { FiltrosCompras } from '@/features/compras/types/compras.types'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useCompras(filtros: FiltrosCompras) {
  return useQuery({ queryKey: qk.compras.lista(filtros), queryFn: () => listarCompras(filtros) })
}

export function useCompra(id: string) {
  return useQuery({ queryKey: qk.compras.detalle(id), queryFn: () => obtenerCompra(id) })
}

export function useRegistrarCompra() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, evidencia }: { datos: CompraForm; evidencia?: File }) =>
      registrarCompra(datos, evidencia),
    onSuccess: (compra) => {
      toast.exito(`Se registró la compra ${compra.codigo}.`)
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.compras.lista() }),
        queryClient.invalidateQueries({ queryKey: qk.compras.pendientes() }),
      ])
    },
    onError: (error) => toast.error(error.message),
  })
}
