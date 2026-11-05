import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { EvidenciaInput } from '@/features/compras/components/EvidenciaInput'
import { useRegistrarCotizacion } from '@/features/compras/hooks/useCotizaciones'
import { useProveedores } from '@/features/compras/hooks/useProveedores'
import { formatPrecioUnitario, previewPrecioUnitario } from '@/features/compras/lib/precio'
import {
  type CotizacionForm,
  type CotizacionFormInput,
  cotizacionFormSchema,
} from '@/features/compras/types/compras.schemas'
import { useMateriales } from '@/features/inventario'
import { fechaHoy } from '@/shared/lib/format'
import { Button, Field, Input, Modal, Select } from '@/shared/ui'

interface CotizacionModalProps {
  abierto: boolean
  onCerrar: () => void
}

const vacio = (): CotizacionFormInput => ({
  proveedor_id: '',
  material_id: '',
  fecha: fechaHoy(),
  precio_millar: '',
})

/** CUS-05: cotización por millar con evidencia; el precio unitario se ve en vivo (BR-006). */
export function CotizacionModal({ abierto, onCerrar }: CotizacionModalProps) {
  const registrar = useRegistrarCotizacion()
  const proveedores = useProveedores()
  const materiales = useMateriales()
  const [evidencia, setEvidencia] = useState<File>()
  const { register, handleSubmit, watch, reset, formState } = useForm<
    CotizacionFormInput,
    unknown,
    CotizacionForm
  >({ resolver: zodResolver(cotizacionFormSchema), defaultValues: vacio() })
  const { errors } = formState

  useEffect(() => {
    if (abierto) {
      reset(vacio())
      setEvidencia(undefined)
    }
  }, [abierto, reset])

  const proveedor = proveedores.data?.find((p) => p.id === watch('proveedor_id'))
  const ofrecidos = materiales.data?.filter((m) => proveedor?.materiales.includes(m.id)) ?? []
  const unitario = previewPrecioUnitario(watch('precio_millar'))

  const enviar = (datos: CotizacionForm) =>
    registrar.mutate({ datos, evidencia }, { onSuccess: onCerrar })

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Registrar cotización">
      <form onSubmit={handleSubmit(enviar)} className="flex flex-col gap-5" noValidate>
        <Field label="Proveedor" htmlFor="c-proveedor" error={errors.proveedor_id?.message}>
          <Select
            id="c-proveedor"
            invalid={Boolean(errors.proveedor_id)}
            {...register('proveedor_id')}
          >
            <option value="">Elige un proveedor</option>
            {proveedores.data
              ?.filter((p) => p.activo)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.razon_social}
                </option>
              ))}
          </Select>
        </Field>
        <Field
          label="Material"
          htmlFor="c-material"
          error={errors.material_id?.message}
          hint={
            proveedor && ofrecidos.length === 0
              ? 'Este proveedor no tiene materiales asignados.'
              : undefined
          }
        >
          <Select
            id="c-material"
            disabled={!proveedor}
            invalid={Boolean(errors.material_id)}
            {...register('material_id')}
          >
            <option value="">
              {proveedor ? 'Elige un material' : 'Primero elige el proveedor'}
            </option>
            {ofrecidos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre} ({m.unidad})
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Fecha" htmlFor="c-fecha" error={errors.fecha?.message}>
            <Input
              id="c-fecha"
              type="date"
              invalid={Boolean(errors.fecha)}
              {...register('fecha')}
            />
          </Field>
          <Field
            label="Precio por millar (S/)"
            htmlFor="c-millar"
            error={errors.precio_millar?.message}
          >
            <Input
              id="c-millar"
              inputMode="decimal"
              placeholder="45.00"
              invalid={Boolean(errors.precio_millar)}
              {...register('precio_millar')}
            />
          </Field>
        </div>
        <output
          htmlFor="c-millar"
          aria-live="polite"
          className="flex items-baseline justify-between rounded-control bg-primary-soft px-4 py-3"
        >
          <span className="text-[13px]">Precio unitario</span>
          <span className="text-lg font-semibold tabular-nums">
            {unitario === null ? '—' : formatPrecioUnitario(unitario)}
          </span>
        </output>
        <EvidenciaInput onCambiar={setEvidencia} />
        <div className="flex gap-2">
          <Button type="submit" loading={registrar.isPending}>
            Registrar cotización
          </Button>
          <Button variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
