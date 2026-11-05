import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useGuardarProducto } from '@/features/inventario/hooks/useGuardarCatalogo'
import {
  type ProductoForm,
  type ProductoFormInput,
  productoFormSchema,
} from '@/features/inventario/types/inventario.schemas'
import type { Producto } from '@/features/inventario/types/inventario.types'
import { Button, Drawer, Field, Input, Switch } from '@/shared/ui'

interface ProductoDrawerProps {
  /** `null` cerrado; `'nuevo'` para crear. */
  producto: Producto | 'nuevo' | null
  onCerrar: () => void
}

const VACIO: ProductoFormInput = {
  codigo: '',
  nombre: '',
  categoria: '',
  precio_venta: '',
  es_impreso: false,
  activo: true,
}

/** CUS-10: el Administrador crea o edita un producto terminado. La receta va en su detalle. */
export function ProductoDrawer({ producto, onCerrar }: ProductoDrawerProps) {
  const guardar = useGuardarProducto()
  const editando = producto !== null && producto !== 'nuevo' ? producto : null
  const { register, handleSubmit, formState } = useForm<ProductoFormInput, unknown, ProductoForm>({
    resolver: zodResolver(productoFormSchema),
    values: editando
      ? {
          codigo: editando.codigo,
          nombre: editando.nombre,
          categoria: editando.categoria,
          precio_venta: String(editando.precio_venta),
          es_impreso: editando.es_impreso,
          activo: editando.activo,
        }
      : VACIO,
  })
  const { errors } = formState

  const enviar = (datos: ProductoForm) =>
    guardar.mutate({ datos, id: editando?.id }, { onSuccess: onCerrar })

  return (
    <Drawer
      abierto={producto !== null}
      onCerrar={onCerrar}
      titulo={editando ? 'Editar producto' : 'Nuevo producto'}
    >
      <form onSubmit={handleSubmit(enviar)} className="flex flex-col gap-5" noValidate>
        <Field label="Código" htmlFor="p-codigo" error={errors.codigo?.message}>
          <Input id="p-codigo" invalid={Boolean(errors.codigo)} {...register('codigo')} />
        </Field>
        <Field label="Nombre" htmlFor="p-nombre" error={errors.nombre?.message}>
          <Input id="p-nombre" invalid={Boolean(errors.nombre)} {...register('nombre')} />
        </Field>
        <Field label="Categoría" htmlFor="p-categoria" error={errors.categoria?.message}>
          <Input id="p-categoria" invalid={Boolean(errors.categoria)} {...register('categoria')} />
        </Field>
        <Field label="Precio de venta (S/)" htmlFor="p-precio" error={errors.precio_venta?.message}>
          <Input
            id="p-precio"
            inputMode="decimal"
            invalid={Boolean(errors.precio_venta)}
            {...register('precio_venta')}
          />
        </Field>
        <Switch
          label="Producto impreso"
          descripcion="Cuenta lotes para avisar la renovación del diseño."
          {...register('es_impreso')}
        />
        <Switch label="Activo" {...register('activo')} />
        <div className="flex gap-2">
          <Button type="submit" loading={guardar.isPending}>
            {editando ? 'Guardar cambios' : 'Crear producto'}
          </Button>
          <Button variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
