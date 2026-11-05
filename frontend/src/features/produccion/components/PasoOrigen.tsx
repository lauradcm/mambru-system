import type { OrigenLote } from '@/features/produccion/types/produccion.types'
import { cn } from '@/shared/lib/cn'

interface PasoOrigenProps {
  origen: OrigenLote
  onCambiar: (o: OrigenLote) => void
  /** Código del pedido si se llegó desde "Crear lote" de un pedido confirmado. */
  pedido?: string
}

/** Paso 2: el origen del lote, como dos tarjetas grandes de opción única. */
export function PasoOrigen({ origen, onCambiar, pedido }: PasoOrigenProps) {
  const opciones: {
    valor: OrigenLote
    titulo: string
    detalle: string
    deshabilitada?: boolean
  }[] = [
    {
      valor: 'STOCK',
      titulo: 'Para stock',
      detalle: 'Reponer el almacén de productos terminados.',
    },
    {
      valor: 'PEDIDO',
      titulo: 'Para un pedido',
      // Q-45: el lote de pedido se crea desde "Crear lote" del pedido, que trae su id.
      detalle: pedido
        ? `Lo producido se reserva para el pedido ${pedido}.`
        : 'Se crea desde un pedido que requiere producción.',
      deshabilitada: !pedido,
    },
  ]
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-base font-semibold">¿Para qué es este lote?</legend>
      {opciones.map((o) => (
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
