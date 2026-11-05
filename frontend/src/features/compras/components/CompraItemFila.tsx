import { Trash2 } from 'lucide-react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { subtotal } from '@/features/compras/lib/total'
import type { CompraFormInput } from '@/features/compras/types/compras.schemas'
import type { MaterialRef } from '@/features/compras/types/compras.types'
import { formatSoles } from '@/shared/lib/format'
import { Field, Input, Select } from '@/shared/ui'

interface CompraItemFilaProps {
  indice: number
  materiales: MaterialRef[]
  valores: CompraFormInput['items'][number]
  register: UseFormRegister<CompraFormInput>
  errores?: FieldErrors<CompraFormInput>['items']
  onMaterial: (materialId: string) => void
  onQuitar?: () => void
}

/** Una fila de la compra: material (solo los que ofrece el proveedor), cantidad y precio. */
export function CompraItemFila(props: CompraItemFilaProps) {
  const { indice: i, materiales, valores, register, errores, onMaterial, onQuitar } = props
  const error = errores?.[i]
  const unidad = materiales.find((m) => m.id === valores.material_id)?.unidad

  return (
    <li className="flex flex-col gap-3 rounded-control border border-border p-3">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field
            label={`Material ${i + 1}`}
            htmlFor={`item-${i}-material`}
            error={error?.material_id?.message}
          >
            <Select
              id={`item-${i}-material`}
              invalid={Boolean(error?.material_id)}
              {...register(`items.${i}.material_id`, {
                onChange: (e) => onMaterial(e.target.value),
              })}
            >
              <option value="">Elige un material</option>
              {materiales.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {onQuitar && (
          <button
            type="button"
            onClick={onQuitar}
            aria-label={`Quitar material ${i + 1}`}
            className="grid size-12 shrink-0 place-items-center rounded-control text-danger-text hover:bg-danger-soft"
          >
            <Trash2 size={18} aria-hidden />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field
          label={`Cantidad${unidad ? ` (${unidad})` : ''}`}
          htmlFor={`item-${i}-cantidad`}
          error={error?.cantidad?.message}
        >
          <Input
            id={`item-${i}-cantidad`}
            inputMode="decimal"
            invalid={Boolean(error?.cantidad)}
            {...register(`items.${i}.cantidad`)}
          />
        </Field>
        <Field
          label="Precio unitario (S/)"
          htmlFor={`item-${i}-precio`}
          error={error?.precio_unitario?.message}
        >
          <Input
            id={`item-${i}-precio`}
            inputMode="decimal"
            invalid={Boolean(error?.precio_unitario)}
            {...register(`items.${i}.precio_unitario`)}
          />
        </Field>
        <p className="col-span-2 flex items-center justify-between text-[13px] sm:col-span-1 sm:flex-col sm:items-end sm:justify-end sm:pb-3">
          <span className="text-muted">Subtotal</span>
          <span className="font-semibold tabular-nums">{formatSoles(subtotal(valores))}</span>
        </p>
      </div>
    </li>
  )
}
