import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { borrarMeta, crearMeta, listarMetas } from '@/features/produccion/services/metas.service'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useMetas(habilitado: boolean) {
  return useQuery({ queryKey: qk.produccion.metas(), queryFn: listarMetas, enabled: habilitado })
}

function useMutacionMeta<T>(fn: (v: T) => Promise<void>, mensaje: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      toast.exito(mensaje)
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.produccion.metas() }),
        queryClient.invalidateQueries({ queryKey: [...qk.produccion.all, 'avance'] }),
      ])
    },
    onError: (error) => toast.error(error.message),
  })
}

export const useCrearMeta = () => useMutacionMeta(crearMeta, 'Meta guardada.')
export const useBorrarMeta = () => useMutacionMeta(borrarMeta, 'Meta borrada.')
