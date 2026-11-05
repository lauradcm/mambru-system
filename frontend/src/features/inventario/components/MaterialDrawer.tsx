import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useGuardarMaterial } from '@/features/inventario/hooks/useGuardarCatalogo'
import {
  type MaterialForm,
  type MaterialFormInput,
  materialFormSchema,
} from '@/features/inventario/types/inventario.schemas'
import type { Material } from '@/features/inventario/types/inventario.types'
import { Button, Drawer, Field, Input, Switch } from '@/shared/ui'

interface MaterialDrawerProps {
  /** `null` cerrado; `'nuevo'` para crear. */
  material: Material | 'nuevo' | null
  onCerrar: () => void
}

const VACIO: MaterialFormInput = {
  codigo: '',
  nombre: '',
  unidad: '',
  stock_minimo: '0',
  activo: true,
}

/** CUS-09: el Administrador crea o edita un material. El stock solo cambia con movimientos. */
export function MaterialDrawer({ material, onCerrar }: MaterialDrawerProps) {
  const guardar = useGuardarMaterial()
  const editando = material !== null && material !== 'nuevo' ? material : null
  const { register, handleSubmit, formState } = useForm<MaterialFormInput, unknown, MaterialForm>({
    resolver: zodResolver(materialFormSchema),
    values: editando
      ? {
          codigo: editando.codigo,
          nombre: editando.nombre,
          unidad: editando.unidad,
          stock_minimo: String(editando.stock_minimo),
          activo: editando.activo,
        }
      : VACIO,
  })
  const { errors } = formState

  const enviar = (datos: MaterialForm) =>
    guardar.mutate({ datos, id: editando?.id }, { onSuccess: onCerrar })

  return (
    <Drawer
      abierto={material !== null}
      onCerrar={onCerrar}
      titulo={editando ? 'Editar material' : 'Nuevo material'}
    >
      <form onSubmit={handleSubmit(enviar)} className="flex flex-col gap-5" noValidate>
        <Field label="Código" htmlFor="m-codigo" error={errors.codigo?.message}>
          <Input id="m-codigo" invalid={Boolean(errors.codigo)} {...register('codigo')} />
        </Field>
        <Field label="Nombre" htmlFor="m-nombre" error={errors.nombre?.message}>
          <Input id="m-nombre" invalid={Boolean(errors.nombre)} {...register('nombre')} />
        </Field>
        <Field label="Unidad" htmlFor="m-unidad" error={errors.unidad?.message}>
          <Input
            id="m-unidad"
            placeholder="hoja, pliego, kg, rollo…"
            invalid={Boolean(errors.unidad)}
            {...register('unidad')}
          />
        </Field>
        <Field
          label="Stock mínimo"
          htmlFor="m-minimo"
          error={errors.stock_minimo?.message}
          hint="Bajo este valor se crea una alerta."
        >
          <Input
            id="m-minimo"
            inputMode="decimal"
            invalid={Boolean(errors.stock_minimo)}
            {...register('stock_minimo')}
          />
        </Field>
        <Switch
          label="Activo"
          descripcion="Los inactivos no se ofrecen en compras ni recetas."
          {...register('activo')}
        />
        <div className="flex gap-2">
          <Button type="submit" loading={guardar.isPending}>
            {editando ? 'Guardar cambios' : 'Crear material'}
          </Button>
          <Button variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
