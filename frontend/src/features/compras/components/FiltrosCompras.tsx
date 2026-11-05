import { ESTADO_COMPRA } from '@/features/compras/lib/estado'
import type {
  EstadoCompra,
  FiltrosCompras as Filtros,
} from '@/features/compras/types/compras.types'
import { Button, Field, Input, Select } from '@/shared/ui'

interface FiltrosComprasProps {
  filtros: Filtros
  onCambiar: (filtros: Filtros) => void
}

/** Estado y rango de fechas (inclusive). */
export function FiltrosCompras({ filtros, onCambiar }: FiltrosComprasProps) {
  const fijar = (cambio: Partial<Filtros>) => onCambiar({ ...filtros, ...cambio })
  const hayFiltros = Boolean(filtros.estado || filtros.desde || filtros.hasta)

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-full sm:w-44">
        <Field label="Estado" htmlFor="f-estado">
          <Select
            id="f-estado"
            value={filtros.estado ?? ''}
            onChange={(e) =>
              fijar({ estado: (e.target.value || undefined) as EstadoCompra | undefined })
            }
          >
            <option value="">Todos</option>
            {Object.entries(ESTADO_COMPRA).map(([valor, { etiqueta }]) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="w-[calc(50%-6px)] sm:w-44">
        <Field label="Desde" htmlFor="f-desde">
          <Input
            id="f-desde"
            type="date"
            value={filtros.desde ?? ''}
            max={filtros.hasta}
            onChange={(e) => fijar({ desde: e.target.value || undefined })}
          />
        </Field>
      </div>
      <div className="w-[calc(50%-6px)] sm:w-44">
        <Field label="Hasta" htmlFor="f-hasta">
          <Input
            id="f-hasta"
            type="date"
            value={filtros.hasta ?? ''}
            min={filtros.desde}
            onChange={(e) => fijar({ hasta: e.target.value || undefined })}
          />
        </Field>
      </div>
      {hayFiltros && (
        <Button variant="ghost" onClick={() => onCambiar({})}>
          Limpiar filtros
        </Button>
      )}
    </div>
  )
}
