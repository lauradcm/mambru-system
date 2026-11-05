import {
  ETIQUETA_NIVEL,
  nivelStock,
  porcentajeBarra,
  TONO_NIVEL,
} from '@/features/inventario/lib/nivel'
import { cn } from '@/shared/lib/cn'
import { formatCantidad } from '@/shared/lib/format'
import { Badge } from '@/shared/ui'

const RELLENO = { success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' } as const

interface NivelStockProps {
  stock: number
  minimo: number
  unidad: string
}

/** Barra de nivel frente al mínimo, con texto: el estado nunca depende solo del color. */
export function NivelStock({ stock, minimo, unidad }: NivelStockProps) {
  const nivel = nivelStock(stock, minimo)
  const porcentaje = porcentajeBarra(stock, minimo)
  return (
    <div className="flex min-w-44 flex-col gap-1.5" data-nivel={nivel}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium tabular-nums">
          {formatCantidad(stock)} <span className="text-[13px] text-muted">{unidad}</span>
        </span>
        <Badge tone={TONO_NIVEL[nivel]}>{ETIQUETA_NIVEL[nivel]}</Badge>
      </div>
      {/* Decorativa: el nivel ya se dice en texto con el Badge. */}
      <div aria-hidden className="relative h-2 overflow-hidden rounded-pill bg-bg">
        <div
          className={cn('h-full rounded-pill', RELLENO[nivel])}
          style={{ width: `${porcentaje}%` }}
        />
        {minimo > 0 && <span className="absolute inset-y-0 left-1/2 w-0.5 bg-muted" />}
      </div>
    </div>
  )
}
