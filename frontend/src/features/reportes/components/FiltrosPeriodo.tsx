import { useId } from 'react'
import type { FiltrosReporte } from '@/features/reportes/types/reportes.types'
import { Field, Input, Switch } from '@/shared/ui'

interface Props {
  filtros: FiltrosReporte
  onCambiar: (filtros: FiltrosReporte) => void
  error: string | null
}

/** Periodo del reporte y, si se pide, el periodo con el que se compara. */
export function FiltrosPeriodo({ filtros, onCambiar, error }: Props) {
  const id = useId()
  const comparar = filtros.compararDesde !== undefined
  const cambiar = (campo: keyof FiltrosReporte, valor: string) =>
    onCambiar({ ...filtros, [campo]: valor })

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="sr-only">Periodo del reporte</legend>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Desde" htmlFor={`${id}-desde`}>
          <Input
            id={`${id}-desde`}
            type="date"
            value={filtros.desde}
            max={filtros.hasta}
            onChange={(e) => cambiar('desde', e.target.value)}
          />
        </Field>
        <Field label="Hasta" htmlFor={`${id}-hasta`}>
          <Input
            id={`${id}-hasta`}
            type="date"
            value={filtros.hasta}
            min={filtros.desde}
            onChange={(e) => cambiar('hasta', e.target.value)}
          />
        </Field>
        {comparar && (
          <>
            <Field label="Comparar desde" htmlFor={`${id}-cdesde`}>
              <Input
                id={`${id}-cdesde`}
                type="date"
                value={filtros.compararDesde}
                onChange={(e) => cambiar('compararDesde', e.target.value)}
              />
            </Field>
            <Field label="Comparar hasta" htmlFor={`${id}-chasta`}>
              <Input
                id={`${id}-chasta`}
                type="date"
                value={filtros.compararHasta}
                onChange={(e) => cambiar('compararHasta', e.target.value)}
              />
            </Field>
          </>
        )}
      </div>
      <Switch
        checked={comparar}
        onChange={(e) =>
          onCambiar(
            e.target.checked
              ? { ...filtros, compararDesde: '', compararHasta: '' }
              : { desde: filtros.desde, hasta: filtros.hasta },
          )
        }
        label="Elegir el periodo de comparación"
        descripcion="Si no lo eliges, se compara con el periodo anterior de igual duración."
      />
      {error && (
        <p role="alert" className="text-[13px] text-danger-text">
          {error}
        </p>
      )}
    </fieldset>
  )
}
