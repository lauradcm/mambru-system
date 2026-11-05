import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  listarMovimientos,
  registrarMovimiento,
} from '@/features/inventario/services/movimientos.service'
import type { MovimientoForm } from '@/features/inventario/types/inventario.schemas'
import type { FiltrosMovimientos, TipoItem } from '@/features/inventario/types/inventario.types'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useMovimientos(filtros: FiltrosMovimientos) {
  return useQuery({
    queryKey: qk.inventario.movimientos(filtros),
    queryFn: () => listarMovimientos(filtros),
    placeholderData: keepPreviousData,
  })
}

interface RegistrarVars {
  tipoItem: TipoItem
  itemId: string
  datos: MovimientoForm
}

/** Un movimiento cambia stock, historial y quizá alertas (BR-012): se invalidan los tres. */
export function useRegistrarMovimiento() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ tipoItem, itemId, datos }: RegistrarVars) =>
      registrarMovimiento(tipoItem, itemId, datos),
    onSuccess: (_, { tipoItem }) => {
      toast.exito('Movimiento registrado.')
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey:
            tipoItem === 'MATERIAL' ? qk.inventario.materiales() : qk.inventario.productos(),
        }),
        queryClient.invalidateQueries({ queryKey: qk.inventario.movimientos() }),
        queryClient.invalidateQueries({ queryKey: qk.inventario.alertas() }),
      ])
    },
    onError: (error) => toast.error(error.message),
  })
}
