import { useMutation } from '@tanstack/react-query'
import { registrarse } from '@/features/auth/services/auth.service'
import type { RegistroInput } from '@/features/auth/types/auth.schemas'

export function useRegistrarse() {
  return useMutation({
    mutationFn: (d: RegistroInput) => registrarse(d.nombre, d.correo, d.contrasena),
  })
}
