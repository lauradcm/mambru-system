import type { OrigenLote } from '@/features/produccion/types/produccion.types'
import { cn } from '@/shared/lib/cn'

const OPCIONES: { valor: OrigenLote; titulo: string; detalle: string; deshabilitada?: boolean }[] =
  [
    {
      valor: 'STOCK',
      titulo: 'Para stock',
      detalle: 'Reponer el almacén de productos terminados.',
    },
    {
      valor: 'PEDIDO',
      titulo: 'Para un pedido',
      // Q-45: los pedidos llegan en la fase 5; hasta entonces no hay a cuál asociarlo.
      detalle: 'Disponible cuando existan los pedidos (fase 5).',
      deshabilitada: true,
    },
  ]

/** Paso 2: el origen del lote, como dos tarjetas grandes de opción única. */
export function PasoOrigen({
  origen,
  onCambiar,
}: {
  origen: OrigenLote
  onCambiar: (o: OrigenLote) => void
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-base font-semibold">¿Para qué es este lote?</legend>
      {OPCIONES.map((o) => (
        <label
          key={o.valor}
          className={cn(
            'flex min-h-16 items-center gap-4 rounded-control border-2 px-4 py-3 text-base',
            origen === o.valor ? 'border-primary bg-primary-soft' : 'border-border',
            o.deshabilitada ? 'cursor-not-allowed text-muted' : 'cursor-pointer',
          )}
        >
          <input
            type="radio"
            name="origen"
            value={o.valor}
            checked={origen === o.valor}
            disabled={o.deshabilitada}
            onChange={() => onCambiar(o.valor)}
            className="size-5 accent-primary"
          />
          <span>
            <span className="block font-semibold">{o.titulo}</span>
            <span className="block text-muted">{o.detalle}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
