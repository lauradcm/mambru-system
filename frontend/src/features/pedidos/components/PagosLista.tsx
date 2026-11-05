import { Link } from 'react-router'
import { MEDIO_PAGO } from '@/features/pedidos/lib/etiquetas'
import type { Pago } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatFechaHora, formatSoles } from '@/shared/lib/format'

export function PagosLista({ pedidoId, pagos }: { pedidoId: string; pagos: Pago[] }) {
  if (pagos.length === 0) return <p className="text-muted">Aún no hay pagos.</p>
  return (
    <ul className="flex flex-col">
      {pagos.map((p) => (
        <li
          key={p.id}
          className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0"
        >
          <span>
            <span className="block font-semibold tabular-nums">
              {formatSoles(p.monto)} · {MEDIO_PAGO[p.medio]}
            </span>
            <span className="text-[13px] text-muted">{formatFechaHora(p.creado_en)}</span>
          </span>
          <Link
            to={`${SECCIONES.pedidos.path}/${pedidoId}/comprobantes/${p.id}`}
            className="inline-flex h-11 items-center rounded-control px-3 font-semibold text-info-text hover:bg-bg"
          >
            {p.comprobante_numero}
          </Link>
        </li>
      ))}
    </ul>
  )
}
