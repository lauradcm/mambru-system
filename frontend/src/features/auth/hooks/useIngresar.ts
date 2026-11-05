import { useMutation } from '@tanstack/react-query'
import { ingresar } from '@/features/auth/services/auth.service'
import type { LoginInput } from '@/features/auth/types/auth.schemas'

export function useIngresar() {
  return useMutation({ mutationFn: (d: LoginInput) => ingresar(d.correo, d.contrasena) })
}
