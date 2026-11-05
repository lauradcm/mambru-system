import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { formatTelefono } from '@/features/clientes/lib/telefono'
import {
  type ClienteFormInput,
  clienteFormSchema,
  type ClienteForm as Datos,
} from '@/features/clientes/types/clientes.schemas'
import type { Cliente } from '@/features/clientes/types/clientes.types'
import { Button, Field, Input, Select, Switch } from '@/shared/ui'

interface ClienteFormProps {
  cliente?: Cliente
  /** BR-020: solo el Administrador ve y cambia la clasificación. */
  esAdmin: boolean
  guardando: boolean
  onGuardar: (datos: Datos) => void
  onCancelar: () => void
  telefonoInicial?: string
}

export function ClienteForm({
  cliente,
  esAdmin,
  guardando,
  onGuardar,
  onCancelar,
  telefonoInicial,
}: ClienteFormProps) {
  const telefono = cliente?.telefono ?? telefonoInicial
  const { register, handleSubmit, formState } = useForm<ClienteFormInput, unknown, Datos>({
    resolver: zodResolver(clienteFormSchema),
    values: {
      nombre: cliente?.nombre ?? '',
      telefono: telefono ? formatTelefono(telefono) : '',
      direccion: cliente?.direccion ?? '',
      tipo: cliente?.tipo ?? 'MINORISTA',
      activo: cliente?.activo ?? true,
    },
  })
  const { errors } = formState

  return (
    <form onSubmit={handleSubmit(onGuardar)} className="flex flex-col gap-5" noValidate>
      <Field label="Nombre o razón social" htmlFor="cli-nombre" error={errors.nombre?.message}>
        <Input id="cli-nombre" invalid={Boolean(errors.nombre)} {...register('nombre')} />
      </Field>
      <Field
        label="Celular"
        htmlFor="cli-telefono"
        error={errors.telefono?.message}
        hint="Se guarda como +51 9XX XXX XXX."
      >
        <Input
          id="cli-telefono"
          type="tel"
          inputMode="tel"
          placeholder="987 654 321"
          invalid={Boolean(errors.telefono)}
          {...register('telefono')}
        />
      </Field>
      <Field label="Dirección" htmlFor="cli-direccion">
        <Input id="cli-direccion" {...register('direccion')} />
      </Field>
      {esAdmin && (
        <Field label="Clasificación" htmlFor="cli-tipo">
          <Select id="cli-tipo" {...register('tipo')}>
            <option value="MINORISTA">Minorista</option>
            <option value="MAYORISTA">Mayorista</option>
          </Select>
        </Field>
      )}
      {cliente && (
        <Switch
          label="Activo"
          descripcion="Los inactivos no se ofrecen al crear pedidos."
          {...register('activo')}
        />
      )}
      <div className="flex gap-2">
        <Button type="submit" size="lg" loading={guardando}>
          {cliente ? 'Guardar cambios' : 'Registrar cliente'}
        </Button>
        <Button size="lg" variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
