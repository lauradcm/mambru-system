import { ArrowDownToLine, ArrowUpFromLine, ClipboardCheck } from 'lucide-react'
import { ETIQUETA_ORIGEN, ETIQUETA_TIPO, signo } from '@/features/inventario/lib/etiquetas'
import type { Movimiento } from '@/features/inventario/types/inventario.types'
import { cn } from '@/shared/lib/cn'
import { formatCantidad, formatFechaHora } from '@/shared/lib/format'
import { Button, EmptyState, Skeleton } from '@/shared/ui'

const ICONO = { ENTRADA: ArrowDownToLine, SALIDA: ArrowUpFromLine, AJUSTE: ClipboardCheck }
const FONDO = {
  ENTRADA: 'bg-success-soft text-success-text',
  SALIDA: 'bg-bg text-muted',
  AJUSTE: 'bg-info-soft text-info-text',
}

interface LineaTiempoProps {
  movimientos: Movimiento[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
}

/** Últimos movimientos de un ítem, del más reciente al más antiguo. Solo lectura (BR-010). */
export function LineaTiempoMovimientos({
  movimientos,
  cargando,
  error,
  onReintentar,
}: LineaTiempoProps) {
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-danger-text">{error}</p>
        <Button variant="secondary" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    )
  }
  if (cargando || !movimientos) {
    return (
      <div className="flex flex-col gap-3" aria-busy>
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-14 w-full" />
        ))}
      </div>
    )
  }
  if (movimientos.length === 0) return <EmptyState title="Aún no hay movimientos" />

  return (
    <ol className="flex flex-col">
      {movimientos.map((m) => {
        const Icono = ICONO[m.tipo]
        return (
          <li key={m.id} className="relative flex gap-3 pb-5 last:pb-0">
            <span aria-hidden className="absolute top-10 bottom-0 left-5 w-px bg-border" />
            <span
              aria-hidden
              className={cn('grid size-10 shrink-0 place-items-center rounded-pill', FONDO[m.tipo])}
            >
              <Icono size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-medium">
                  {ETIQUETA_TIPO[m.tipo]} {signo(m.tipo)}
                  {formatCantidad(m.cantidad)}
                  <span className="text-muted"> · queda {formatCantidad(m.stock_resultante)}</span>
                </span>
                <time dateTime={m.creado_en} className="text-[13px] text-muted">
                  {formatFechaHora(m.creado_en)}
                </time>
              </p>
              <p className="text-[13px] text-muted">
                {ETIQUETA_ORIGEN[m.origen]} · {m.usuario ?? 'Otro usuario'}
              </p>
              {m.motivo && <p className="text-[13px]">“{m.motivo}”</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
