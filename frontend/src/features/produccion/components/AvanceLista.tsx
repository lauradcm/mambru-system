import type { Avance } from '@/features/produccion/types/produccion.types'
import { formatCantidad } from '@/shared/lib/format'

/** Los mismos datos del gráfico, en texto (el `primary` tiene poco contraste, Q-30). */
export function AvanceLista({ datos }: { datos: Avance[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {datos.map((a) => (
        <li
          key={a.producto_id}
          className="flex items-baseline justify-between gap-3 border-b border-border pb-2 last:border-b-0"
        >
          <span>{a.nombre}</span>
          <span className="text-right tabular-nums">
            <span className="font-semibold">
              {a.porcentaje === null ? 'Sin meta' : `${a.porcentaje}%`}
            </span>
            <span className="block text-[13px] text-muted">
              {formatCantidad(a.producido)}
              {a.meta !== null && ` de ${formatCantidad(a.meta)}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
