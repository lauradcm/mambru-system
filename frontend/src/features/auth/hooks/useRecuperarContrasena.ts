import { useMutation } from '@tanstack/react-query'
import { recuperarContrasena } from '@/features/auth/services/auth.service'
import type { RecuperarInput } from '@/features/auth/types/auth.schemas'

export function useRecuperarContrasena() {
  return useMutation({ mutationFn: (d: RecuperarInput) => recuperarContrasena(d.correo) })
}
