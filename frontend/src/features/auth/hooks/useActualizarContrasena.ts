import { useMutation } from '@tanstack/react-query'
import { actualizarContrasena } from '@/features/auth/services/auth.service'
import type { NuevaContrasenaInput } from '@/features/auth/types/auth.schemas'

export function useActualizarContrasena() {
  return useMutation({
    mutationFn: (d: NuevaContrasenaInput) => actualizarContrasena(d.contrasena),
  })
}
