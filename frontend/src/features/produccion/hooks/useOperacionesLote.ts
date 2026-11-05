import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  crearLote,
  registrarConsumo,
  registrarMerma,
  registrarProduccion,
} from '@/features/produccion/services/lotes.service'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

/** Todo lo que cambia stock refresca inventario (stock, movimientos, alertas) y producción. */
function refrescar(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: qk.inventario.all }),
    queryClient.invalidateQueries({ queryKey: qk.produccion.all }),
  ])
}

export function useCrearLote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: crearLote,
    onSuccess: (lote) => {
      toast.exito(`Se creó el lote ${lote.numero}.`)
      if (lote.alerta_renovacion)
        toast.info('Este producto ya pide renovar su diseño (ver la campana).')
      return refrescar(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRegistrarConsumo(loteId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (items: { material_id: string; cantidad_real: number }[]) =>
      registrarConsumo(loteId, items),
    onSuccess: () => {
      toast.exito('Consumo registrado: los materiales se descontaron del stock.')
      return refrescar(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRegistrarProduccion(loteId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: { cantidad_producida: number; causa_diferencia: string }) =>
      registrarProduccion(loteId, datos),
    onSuccess: () => {
      toast.exito('Producción registrada: el lote quedó terminado.')
      return refrescar(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useRegistrarMerma() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registrarMerma,
    onSuccess: () => {
      toast.exito('Merma registrada.')
      return refrescar(queryClient)
    },
    onError: (error) => toast.error(error.message),
  })
}
