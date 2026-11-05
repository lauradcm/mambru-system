import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useProductos } from '@/features/inventario'
import { useBorrarMeta, useCrearMeta, useMetas } from '@/features/produccion/hooks/useMetas'
import { PERIODO_META } from '@/features/produccion/lib/etiquetas'
import {
  type MetaForm,
  type MetaFormInput,
  metaFormSchema,
} from '@/features/produccion/types/produccion.schemas'
import type { Periodo } from '@/features/produccion/types/produccion.types'
import { fechaHoy, formatCantidad, formatFecha } from '@/shared/lib/format'
import { Button, Drawer, Field, Input, Select, Skeleton } from '@/shared/ui'

interface MetasDrawerProps {
  abierto: boolean
  onCerrar: () => void
}

/** BR-019: el Administrador define metas por producto y periodo; vale la más reciente. */
export function MetasDrawer({ abierto, onCerrar }: MetasDrawerProps) {
  const metas = useMetas(abierto)
  const productos = useProductos()
  const crear = useCrearMeta()
  const borrar = useBorrarMeta()
  const [porBorrar, setPorBorrar] = useState<string | null>(null)
  const { register, handleSubmit, reset, formState } = useForm<MetaFormInput, unknown, MetaForm>({
    resolver: zodResolver(metaFormSchema),
    defaultValues: { producto_id: '', periodo: 'MENSUAL', cantidad: '', vigente_desde: fechaHoy() },
  })
  const { errors } = formState
  const enviar = (datos: MetaForm) =>
    crear.mutate(datos, { onSuccess: () => reset({ ...datos, cantidad: '' }) })

  return (
    <Drawer abierto={abierto} onCerrar={onCerrar} titulo="Metas de producción">
      <form onSubmit={handleSubmit(enviar)} className="mb-6 flex flex-col gap-4" noValidate>
        <Field label="Producto" htmlFor="meta-producto" error={errors.producto_id?.message}>
          <Select
            id="meta-producto"
            invalid={Boolean(errors.producto_id)}
            {...register('producto_id')}
          >
            <option value="">Elige un producto</option>
            {productos.data
              ?.filter((p) => p.activo)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Periodo" htmlFor="meta-periodo">
            <Select id="meta-periodo" {...register('periodo')}>
              {(Object.keys(PERIODO_META) as Periodo[]).map((p) => (
                <option key={p} value={p}>
                  {PERIODO_META[p]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Cantidad (unid.)" htmlFor="meta-cantidad" error={errors.cantidad?.message}>
            <Input
              id="meta-cantidad"
              inputMode="decimal"
              invalid={Boolean(errors.cantidad)}
              {...register('cantidad')}
            />
          </Field>
        </div>
        <Field
          label="Vigente desde"
          htmlFor="meta-desde"
          error={errors.vigente_desde?.message}
          hint="Reemplaza a la meta anterior del mismo producto y periodo desde esta fecha."
        >
          <Input
            id="meta-desde"
            type="date"
            invalid={Boolean(errors.vigente_desde)}
            {...register('vigente_desde')}
          />
        </Field>
        <Button type="submit" loading={crear.isPending}>
          Guardar meta
        </Button>
      </form>
      <h3 className="mb-2 font-semibold">Metas registradas</h3>
      {metas.isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : metas.isError ? (
        <p role="alert" className="text-danger-text">
          {metas.error.message}
        </p>
      ) : (
        <ul className="flex flex-col">
          {metas.data.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-b-0"
            >
              <span>
                <span className="block">{m.producto.nombre}</span>
                <span className="text-[13px] text-muted tabular-nums">
                  {PERIODO_META[m.periodo]} · {formatCantidad(m.cantidad)} unid. · desde{' '}
                  {formatFecha(m.vigente_desde)}
                </span>
              </span>
              {porBorrar === m.id ? (
                <span className="flex shrink-0 gap-1">
                  <Button
                    variant="danger"
                    loading={borrar.isPending}
                    onClick={() => borrar.mutate(m.id, { onSettled: () => setPorBorrar(null) })}
                  >
                    Borrar
                  </Button>
                  <Button variant="ghost" onClick={() => setPorBorrar(null)}>
                    No
                  </Button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setPorBorrar(m.id)}
                  aria-label={`Borrar meta ${PERIODO_META[m.periodo].toLowerCase()} de ${m.producto.nombre} desde ${formatFecha(m.vigente_desde)}`}
                  className="grid size-11 shrink-0 place-items-center rounded-control text-danger-text hover:bg-danger-soft"
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}
