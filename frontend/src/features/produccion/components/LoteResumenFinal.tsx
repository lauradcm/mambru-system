import type { LoteDetalle } from '@/features/produccion/types/produccion.types'
import { formatCantidad, formatFechaHora } from '@/shared/lib/format'

/** Lote terminado: producido, diferencia con su causa y consumo real frente al esperado. */
export function LoteResumenFinal({ lote }: { lote: LoteDetalle }) {
  return (
    <div className="flex flex-col gap-4 text-base">
      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="text-[13px] text-muted">Producido</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {formatCantidad(lote.cantidad_producida ?? 0)}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Diferencia</dt>
          <dd className="text-lg font-semibold tabular-nums">
            {formatCantidad(lote.diferencia ?? 0)}
          </dd>
        </div>
        {lote.causa_diferencia && (
          <div className="col-span-2">
            <dt className="text-[13px] text-muted">Causa</dt>
            <dd>{lote.causa_diferencia}</dd>
          </div>
        )}
        {lote.terminado_en && (
          <div className="col-span-2">
            <dt className="text-[13px] text-muted">Terminado</dt>
            <dd>{formatFechaHora(lote.terminado_en)}</dd>
          </div>
        )}
      </dl>
      <ul aria-label="Consumo de materiales" className="flex flex-col">
        {lote.consumos.map((c) => (
          <li
            key={c.material_id}
            className="flex justify-between gap-3 border-b border-border py-2 last:border-b-0"
          >
            <span>{c.material.nombre}</span>
            <span className="tabular-nums">
              {formatCantidad(c.cantidad_real ?? 0)} de {formatCantidad(c.cantidad_esperada)}{' '}
              {c.material.unidad}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
