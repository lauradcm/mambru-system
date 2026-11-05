import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  listarCotizaciones,
  registrarCotizacion,
} from '@/features/compras/services/cotizaciones.service'
import { urlEvidencia } from '@/features/compras/services/evidencias.service'
import type { CotizacionForm } from '@/features/compras/types/compras.schemas'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useCotizaciones() {
  return useQuery({ queryKey: qk.compras.cotizaciones(), queryFn: listarCotizaciones })
}

export function useRegistrarCotizacion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, evidencia }: { datos: CotizacionForm; evidencia?: File }) =>
      registrarCotizacion(datos, evidencia),
    onSuccess: () => toast.exito('Cotización registrada.'),
    onError: (error) => toast.error(error.message),
    // También si falló solo la evidencia: la cotización ya existe.
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.compras.cotizaciones() }),
  })
}

/** URL firmada de una evidencia; se pide al abrirla y vence a los 10 minutos. */
export function useUrlEvidencia(path: string | null, habilitado: boolean) {
  return useQuery({
    queryKey: qk.compras.evidencia(path ?? ''),
    queryFn: () => urlEvidencia(path ?? ''),
    enabled: Boolean(path) && habilitado,
    staleTime: 5 * 60_000,
  })
}
