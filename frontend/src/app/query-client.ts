import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/lib/api'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Reintentar no arregla errores de negocio ni de permisos; solo fallos de red o del servidor.
      retry: (intentos, error) =>
        intentos < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
    },
  },
})
