import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { MaterialesOfrecidos } from '@/features/compras/components/MaterialesOfrecidos'
import { useGuardarProveedor } from '@/features/compras/hooks/useProveedores'
import {
  type ProveedorForm,
  type ProveedorFormInput,
  proveedorFormSchema,
} from '@/features/compras/types/compras.schemas'
import type { Proveedor } from '@/features/compras/types/compras.types'
import { useMateriales } from '@/features/inventario'
import { Button, Drawer, Field, Input, Switch } from '@/shared/ui'

interface ProveedorDrawerProps {
  /** `null` cerrado; `'nuevo'` para crear. */
  proveedor: Proveedor | 'nuevo' | null
  onCerrar: () => void
}

const VACIO: ProveedorFormInput = {
  razon_social: '',
  ruc: '',
  contacto_nombre: '',
  telefono: '',
  correo: '',
  activo: true,
  materiales: [],
}

/** CUS-04: el Administrador registra o edita un proveedor y los materiales que ofrece. */
export function ProveedorDrawer({ proveedor, onCerrar }: ProveedorDrawerProps) {
  const guardar = useGuardarProveedor()
  const materiales = useMateriales()
  const actual = proveedor !== null && proveedor !== 'nuevo' ? proveedor : undefined
  const { register, handleSubmit, control, formState } = useForm<
    ProveedorFormInput,
    unknown,
    ProveedorForm
  >({
    resolver: zodResolver(proveedorFormSchema),
    values: actual
      ? {
          razon_social: actual.razon_social,
          ruc: actual.ruc ?? '',
          contacto_nombre: actual.contacto_nombre ?? '',
          telefono: actual.telefono ?? '',
          correo: actual.correo ?? '',
          activo: actual.activo,
          materiales: actual.materiales,
        }
      : VACIO,
  })
  const { errors } = formState
  const enviar = (datos: ProveedorForm) =>
    guardar.mutate({ datos, actual }, { onSuccess: onCerrar })

  return (
    <Drawer
      abierto={proveedor !== null}
      onCerrar={onCerrar}
      titulo={actual ? 'Editar proveedor' : 'Nuevo proveedor'}
    >
      <form onSubmit={handleSubmit(enviar)} className="flex flex-col gap-5" noValidate>
        <Field label="Razón social" htmlFor="p-razon" error={errors.razon_social?.message}>
          <Input
            id="p-razon"
            invalid={Boolean(errors.razon_social)}
            {...register('razon_social')}
          />
        </Field>
        <Field label="RUC" htmlFor="p-ruc" error={errors.ruc?.message}>
          <Input
            id="p-ruc"
            inputMode="numeric"
            maxLength={11}
            invalid={Boolean(errors.ruc)}
            {...register('ruc')}
          />
        </Field>
        <Field label="Contacto" htmlFor="p-contacto">
          <Input id="p-contacto" {...register('contacto_nombre')} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Teléfono" htmlFor="p-telefono">
            <Input id="p-telefono" type="tel" {...register('telefono')} />
          </Field>
          <Field label="Correo" htmlFor="p-correo" error={errors.correo?.message}>
            <Input
              id="p-correo"
              type="email"
              invalid={Boolean(errors.correo)}
              {...register('correo')}
            />
          </Field>
        </div>
        <Controller
          control={control}
          name="materiales"
          render={({ field }) => (
            <MaterialesOfrecidos
              materiales={materiales.data ?? []}
              seleccionados={field.value}
              onCambiar={field.onChange}
            />
          )}
        />
        <Switch
          label="Activo"
          descripcion="Los inactivos no se ofrecen al registrar compras ni cotizaciones."
          {...register('activo')}
        />
        <div className="flex gap-2">
          <Button type="submit" loading={guardar.isPending}>
            {actual ? 'Guardar cambios' : 'Crear proveedor'}
          </Button>
          <Button variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
