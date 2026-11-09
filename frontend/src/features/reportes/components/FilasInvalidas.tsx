import { CircleAlert } from 'lucide-react'
import type { FilaInvalida } from '@/features/reportes/types/reportes.types'

interface Props {
  filas: FilaInvalida[]
  total: number
}

/** BR-030: el archivo no se importó; qué filas corregir y por qué. */
export function FilasInvalidas({ filas, total }: Props) {
  return (
    <section
      role="alert"
      aria-labelledby="filas-invalidas-titulo"
      className="flex flex-col gap-3 rounded-card bg-danger-soft p-5"
    >
      <h3
        id="filas-invalidas-titulo"
        className="flex items-center gap-2 text-base font-semibold text-danger-text"
      >
        <CircleAlert size={18} aria-hidden />
        No se importó ninguna venta: {total === 1 ? 'hay 1 fila' : `hay ${total} filas`} con errores
      </h3>
      <p className="text-[13px] text-danger-text">
        Corrige estas filas en el archivo y vuelve a subirlo.
      </p>
      <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto rounded-control bg-surface p-2">
        {filas.map((f) => (
          <li
            key={`${f.fila}-${f.motivo}`}
            className="flex gap-3 rounded-control px-2 py-1.5 text-[15px]"
          >
            <span className="w-16 shrink-0 font-semibold tabular-nums">Fila {f.fila}</span>
            <span>{f.motivo}</span>
          </li>
        ))}
      </ul>
      {total > filas.length && (
        <p className="text-[13px] text-danger-text">
          Se muestran las primeras {filas.length} de {total}.
        </p>
      )}
    </section>
  )
}
