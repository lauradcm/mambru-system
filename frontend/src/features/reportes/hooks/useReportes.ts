import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import {
  descargarPlantilla,
  exportarReporte,
  importarVentas,
  obtenerDemanda,
  obtenerReporte,
} from '@/features/reportes/services/reportes.service'
import type {
  FiltrosReporte,
  FormatoExportacion,
  TipoReporte,
} from '@/features/reportes/types/reportes.types'
import { toast } from '@/shared/hooks/useToast'
import { guardarArchivo } from '@/shared/lib/archivo'
import { qk } from '@/shared/lib/query-keys'

export function useReporte(tipo: TipoReporte, filtros: FiltrosReporte, habilitado = true) {
  return useQuery({
    queryKey: qk.reportes.reporte(tipo, filtros),
    queryFn: () => obtenerReporte(tipo, filtros),
    enabled: habilitado,
    // Al cambiar filtros se mantiene el reporte anterior en pantalla mientras llega el nuevo.
    placeholderData: keepPreviousData,
  })
}

export function useDemanda(productoId: string | undefined) {
  return useQuery({
    queryKey: qk.reportes.demanda(productoId ?? ''),
    queryFn: () => obtenerDemanda(productoId ?? ''),
    enabled: Boolean(productoId),
  })
}

export function useExportar(tipo: TipoReporte, filtros: FiltrosReporte) {
  return useMutation({
    mutationFn: (formato: FormatoExportacion) => exportarReporte(tipo, filtros, formato),
    onSuccess: (archivo) => {
      guardarArchivo(archivo)
      toast.exito(`Descargaste ${archivo.nombre}.`)
    },
    onError: (e) => toast.error(e.message),
  })
}

export function usePlantilla() {
  return useMutation({
    mutationFn: descargarPlantilla,
    onSuccess: guardarArchivo,
    onError: (e) => toast.error(e.message),
  })
}

export function useImportarVentas() {
  return useMutation({ mutationFn: importarVentas })
}
