import { useAuthStore } from '@/features/auth/store/useAuthStore'

export function useSesion() {
  const estado = useAuthStore((s) => s.estado)
  const perfil = useAuthStore((s) => s.perfil)
  const olvidarPendiente = useAuthStore((s) => s.olvidarPendiente)
  return { estado, perfil, olvidarPendiente }
}
