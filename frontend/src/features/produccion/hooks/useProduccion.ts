import { useQuery } from '@tanstack/react-query'
import {
  listarLotes,
  obtenerLote,
  obtenerResumen,
} from '@/features/produccion/services/lotes.service'
import { obtenerAvance } from '@/features/produccion/services/metas.service'
import type { FiltrosLotes, Periodo } from '@/features/produccion/types/produccion.types'
import { qk } from '@/shared/lib/query-keys'

export function useLotes(filtros: FiltrosLotes) {
  return useQuery({ queryKey: qk.produccion.lotes(filtros), queryFn: () => listarLotes(filtros) })
}

export function useLote(id: string) {
  return useQuery({ queryKey: qk.produccion.lote(id), queryFn: () => obtenerLote(id) })
}

export function useResumenProduccion() {
  return useQuery({ queryKey: qk.produccion.resumen(), queryFn: obtenerResumen })
}

/** BR-019: solo el Administrador (la API responde 403 al Trabajador). */
export function useAvance(periodo: Periodo, habilitado: boolean) {
  return useQuery({
    queryKey: qk.produccion.avance(periodo),
    queryFn: () => obtenerAvance(periodo),
    enabled: habilitado,
  })
}
