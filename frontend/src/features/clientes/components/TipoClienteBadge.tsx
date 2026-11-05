import type { TipoCliente } from '@/features/clientes/types/clientes.types'
import { Badge } from '@/shared/ui'

/** Q-63: Mayorista = info y Minorista = neutral (el mapa de estados no los incluye). */
export function TipoClienteBadge({ tipo }: { tipo: TipoCliente }) {
  return tipo === 'MAYORISTA' ? <Badge tone="info">Mayorista</Badge> : <Badge>Minorista</Badge>
}
