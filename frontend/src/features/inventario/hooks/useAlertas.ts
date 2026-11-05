import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  listarAlertasNoLeidas,
  marcarAlertasLeidas,
} from '@/features/inventario/services/movimientos.service'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useAlertasNoLeidas() {
  return useQuery({
    queryKey: qk.inventario.alertas(),
    queryFn: listarAlertasNoLeidas,
    // La campana está siempre visible: se refresca sola cada minuto.
    refetchInterval: 60_000,
  })
}

export function useMarcarAlertasLeidas() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: marcarAlertasLeidas,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.inventario.alertas() }),
    onError: (error) => toast.error(error.message),
  })
}
