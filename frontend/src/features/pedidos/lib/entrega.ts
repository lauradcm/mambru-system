import type { TipoEntrega } from '@/features/pedidos/types/pedidos.types'
import { formatFecha } from '@/shared/lib/format'

export function textoEntrega(tipo: TipoEntrega, fecha: string | null): string {
  return tipo === 'INMEDIATA' ? 'Inmediata' : fecha ? formatFecha(fecha) : 'Sin fecha'
}
