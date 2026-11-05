import { ArrowDownToLine, ArrowUpFromLine, ClipboardCheck } from 'lucide-react'
import type { TipoMovimiento } from '@/features/inventario/types/inventario.types'
import { cn } from '@/shared/lib/cn'

const OPCIONES = [
  { valor: 'ENTRADA', label: 'Entrada', icono: ArrowDownToLine },
  { valor: 'SALIDA', label: 'Salida', icono: ArrowUpFromLine },
  { valor: 'AJUSTE', label: 'Ajuste', icono: ClipboardCheck },
] as const satisfies readonly { valor: TipoMovimiento; label: string; icono: unknown }[]

interface TipoMovimientoSelectorProps {
  valor: TipoMovimiento
  onCambiar: (tipo: TipoMovimiento) => void
}

/** Tres opciones grandes (48 px) en lugar de un select: una sola mano en el almacén. */
export function TipoMovimientoSelector({ valor, onCambiar }: TipoMovimientoSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium">Tipo de movimiento</legend>
      <div className="grid grid-cols-3 gap-2">
        {OPCIONES.map(({ valor: v, label, icono: Icono }) => (
          <label
            key={v}
            className={cn(
              'flex h-12 cursor-pointer items-center justify-center gap-2 rounded-control border text-base',
              'has-focus-visible:outline-2 has-focus-visible:outline-info',
              valor === v
                ? 'border-primary bg-primary-soft font-semibold'
                : 'border-input-border hover:bg-bg',
            )}
          >
            <input
              type="radio"
              name="tipo"
              value={v}
              checked={valor === v}
              onChange={() => onCambiar(v)}
              className="sr-only"
            />
            <Icono size={18} aria-hidden />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
