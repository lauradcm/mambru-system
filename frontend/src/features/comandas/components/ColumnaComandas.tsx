import { AnimatePresence } from 'motion/react'
import { ComandaCard } from '@/features/comandas/components/ComandaCard'
import type { ComandaTablero } from '@/features/comandas/types/comandas.types'
import { ESTADO_COMANDA, type EstadoComanda } from '@/features/pedidos'
import { cn } from '@/shared/lib/cn'

interface ColumnaComandasProps {
  estado: EstadoComanda
  acento: string
  comandas: ComandaTablero[]
  hoy: string
}

export function ColumnaComandas({ estado, acento, comandas, hoy }: ColumnaComandasProps) {
  const titulo = ESTADO_COMANDA[estado].etiqueta
  return (
    <section
      aria-label={titulo}
      className={cn('flex flex-col gap-3 rounded-card border-t-4 bg-bg p-3', acento)}
    >
      <h2 className="flex items-center justify-between px-1 text-base font-semibold">
        {titulo}
        <span className="min-w-7 rounded-pill bg-surface px-2 text-center text-[13px] tabular-nums">
          {comandas.length}
        </span>
      </h2>
      <ul className="flex min-h-24 flex-col gap-3">
        <AnimatePresence initial={false}>
          {comandas.map((c) => (
            <ComandaCard key={c.id} comanda={c} hoy={hoy} />
          ))}
        </AnimatePresence>
        {comandas.length === 0 && (
          <li className="px-1 py-6 text-center text-[13px] text-muted">Sin comandas</li>
        )}
      </ul>
    </section>
  )
}
