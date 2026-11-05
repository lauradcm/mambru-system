import { ESTADO_LOTE, ORIGEN_LOTE } from '@/features/produccion/lib/etiquetas'
import type {
  EstadoLote,
  FiltrosLotes as Filtros,
  OrigenLote,
} from '@/features/produccion/types/produccion.types'
import { Field, Select } from '@/shared/ui'

interface FiltrosLotesProps {
  filtros: Filtros
  onCambiar: (filtros: Filtros) => void
}

export function FiltrosLotes({ filtros, onCambiar }: FiltrosLotesProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <div className="w-[calc(50%-6px)] sm:w-44">
        <Field label="Estado" htmlFor="f-estado-lote">
          <Select
            id="f-estado-lote"
            value={filtros.estado ?? ''}
            onChange={(e) =>
              onCambiar({
                ...filtros,
                estado: (e.target.value || undefined) as EstadoLote | undefined,
              })
            }
          >
            <option value="">Todos</option>
            {Object.entries(ESTADO_LOTE).map(([v, { etiqueta }]) => (
              <option key={v} value={v}>
                {etiqueta}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="w-[calc(50%-6px)] sm:w-44">
        <Field label="Origen" htmlFor="f-origen-lote">
          <Select
            id="f-origen-lote"
            value={filtros.origen ?? ''}
            onChange={(e) =>
              onCambiar({
                ...filtros,
                origen: (e.target.value || undefined) as OrigenLote | undefined,
              })
            }
          >
            <option value="">Todos</option>
            {Object.entries(ORIGEN_LOTE).map(([v, etiqueta]) => (
              <option key={v} value={v}>
                {etiqueta}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  )
}
