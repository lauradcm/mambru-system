import type {
  Demanda,
  FiltrosReporte,
  FormatoExportacion,
  Importacion,
  Reporte,
  TipoReporte,
} from '@/features/reportes/types/reportes.types'
import { api } from '@/shared/lib/api'

function consulta(filtros: FiltrosReporte, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams({ desde: filtros.desde, hasta: filtros.hasta, ...extra })
  if (filtros.compararDesde && filtros.compararHasta) {
    params.set('comparar_desde', filtros.compararDesde)
    params.set('comparar_hasta', filtros.compararHasta)
  }
  return params.toString()
}

export function obtenerReporte(tipo: TipoReporte, filtros: FiltrosReporte): Promise<Reporte> {
  return api.get(`/reportes/${tipo}?${consulta(filtros)}`)
}

export function exportarReporte(
  tipo: TipoReporte,
  filtros: FiltrosReporte,
  formato: FormatoExportacion,
) {
  return api.descargar(
    `/reportes/${tipo}/exportar?${consulta(filtros, { formato })}`,
    `reporte-${tipo}.${formato}`,
  )
}

export function obtenerDemanda(productoId: string, meses = 12): Promise<Demanda> {
  return api.get(`/demanda/${productoId}?meses=${meses}`)
}

export function importarVentas(archivo: File): Promise<Importacion> {
  return api.subir('/ventas/importar', archivo)
}

export function descargarPlantilla() {
  return api.descargar('/ventas/importar/plantilla', 'plantilla-ventas-historicas.xlsx')
}
