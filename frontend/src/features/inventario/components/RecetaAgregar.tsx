import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  type RecetaItemForm,
  type RecetaItemFormInput,
  recetaItemSchema,
} from '@/features/inventario/types/inventario.schemas'
import type { Material } from '@/features/inventario/types/inventario.types'
import { Button, Field, Input, Select } from '@/shared/ui'

interface RecetaAgregarProps {
  materiales: Material[]
  guardando: boolean
  onAgregar: (item: RecetaItemForm, limpiar: () => void) => void
}

const VACIO: RecetaItemFormInput = { material_id: '', cantidad_por_unidad: '' }

export function RecetaAgregar({ materiales, guardando, onAgregar }: RecetaAgregarProps) {
  const { register, handleSubmit, reset, formState } = useForm<
    RecetaItemFormInput,
    unknown,
    RecetaItemForm
  >({ resolver: zodResolver(recetaItemSchema), defaultValues: VACIO })
  const { errors } = formState

  if (materiales.length === 0) {
    return (
      <p className="text-[13px] text-muted">Todos los materiales activos ya están en la receta.</p>
    )
  }

  return (
    <form
      onSubmit={handleSubmit((d) => onAgregar(d, () => reset(VACIO)))}
      className="grid gap-3 sm:grid-cols-[1fr_9rem_auto] sm:items-start"
      noValidate
    >
      <Field label="Material" htmlFor="receta-material" error={errors.material_id?.message}>
        <Select
          id="receta-material"
          invalid={Boolean(errors.material_id)}
          {...register('material_id')}
        >
          <option value="">Elige un material</option>
          {materiales.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre} ({m.unidad})
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Por unidad"
        htmlFor="receta-cantidad"
        error={errors.cantidad_por_unidad?.message}
      >
        <Input
          id="receta-cantidad"
          inputMode="decimal"
          invalid={Boolean(errors.cantidad_por_unidad)}
          {...register('cantidad_por_unidad')}
        />
      </Field>
      <Button type="submit" variant="secondary" size="lg" loading={guardando} className="sm:mt-6">
        Agregar
      </Button>
    </form>
  )
}
