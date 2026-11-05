import { useAuthStore } from '@/features/auth/store/useAuthStore'

export function useSesion() {
  const estado = useAuthStore((s) => s.estado)
  const perfil = useAuthStore((s) => s.perfil)
  return { estado, perfil }
}
