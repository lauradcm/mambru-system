import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { salir } from '@/features/auth/services/auth.service'

export function useSalir() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: salir,
    onSettled: () => {
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })
}
