import { useMutation, useQueryClient } from '@tanstack/react-query'
import { actualizarUsuario } from '@/features/usuarios/services/usuarios.service'
import type { UsuarioFormInput } from '@/features/usuarios/types/usuario.types'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useActualizarUsuario() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, cambios }: { id: string; cambios: Partial<UsuarioFormInput> }) =>
      actualizarUsuario(id, cambios),
    onSuccess: (usuario) => {
      toast.exito(`Se actualizó a ${usuario.nombre}.`)
      return queryClient.invalidateQueries({ queryKey: qk.usuarios.all })
    },
    onError: (error) => toast.error(error.message),
  })
}
