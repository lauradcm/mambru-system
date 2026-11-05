import { pendienteDe } from '@/features/compras/lib/recepcion'
import type { CompraPendiente } from '@/features/compras/types/compras.types'
import { formatCantidad } from '@/shared/lib/format'
import { Input } from '@/shared/ui'

interface CantidadRecibidaProps {
  item: CompraPendiente['items'][number]
  valor: string
  invalido: boolean
  onCambiar: (valor: string) => void
}

/** Campo grande por material (vista del Trabajador: 48 px y texto de 16 px o más). */
export function CantidadRecibida({ item, valor, invalido, onCambiar }: CantidadRecibidaProps) {
  const id = `recibida-${item.material_id}`
  const pendiente = pendienteDe(item)
  return (
    <li className="flex flex-col gap-2 rounded-control border border-border p-4">
      <label htmlFor={id} className="flex flex-col gap-0.5">
        <span className="text-base font-semibold">{item.nombre}</span>
        <span className="text-base text-muted">
          Cantidad recibida ({item.unidad}) · faltan {formatCantidad(pendiente)} de{' '}
          {formatCantidad(item.cantidad)}
        </span>
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          inputMode="decimal"
          placeholder="0"
          value={valor}
          invalid={invalido}
          aria-describedby={invalido ? `${id}-error` : undefined}
          onChange={(e) => onCambiar(e.target.value)}
          className="text-lg"
        />
        <button
          type="button"
          onClick={() => onCambiar(String(pendiente))}
          disabled={pendiente === 0}
          aria-label={`Recibir todo lo que falta de ${item.nombre}`}
          className="h-12 shrink-0 rounded-control px-4 text-base font-semibold hover:bg-bg disabled:text-muted"
        >
          Todo
        </button>
      </div>
      {invalido && (
        <p id={`${id}-error`} role="alert" className="text-base text-danger-text">
          Escribe un número mayor o igual a cero.
        </p>
      )}
    </li>
  )
}
