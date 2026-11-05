import { useMutation, useQueryClient } from '@tanstack/react-query'
import { renovarDiseno } from '@/features/inventario/services/diseno.service'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

/** Refresca el producto y las alertas (la de "Renovar diseño" queda leída). */
export function useRenovarDiseno() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: renovarDiseno,
    onSuccess: () => {
      toast.exito('Diseño renovado: el contador de lotes volvió a 0.')
      return queryClient.invalidateQueries({ queryKey: qk.inventario.all })
    },
    onError: (error) => toast.error(error.message),
  })
}
