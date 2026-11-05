import { ESTADO_COMANDA } from '@/features/pedidos/lib/etiquetas'
import type { Comanda } from '@/features/pedidos/types/pedidos.types'
import { formatFechaHora } from '@/shared/lib/format'
import { Badge } from '@/shared/ui'

export function HistorialComanda({ comanda }: { comanda: Comanda | null }) {
  if (!comanda) return <p className="text-muted">Se crea al confirmar el pedido.</p>
  return (
    <ol className="flex flex-col gap-2">
      {comanda.historial.map((h) => (
        <li key={h.id} className="flex items-center justify-between gap-3">
          <Badge tone={ESTADO_COMANDA[h.estado].tono}>{ESTADO_COMANDA[h.estado].etiqueta}</Badge>
          <span className="text-[13px] text-muted">{formatFechaHora(h.creado_en)}</span>
        </li>
      ))}
    </ol>
  )
}
