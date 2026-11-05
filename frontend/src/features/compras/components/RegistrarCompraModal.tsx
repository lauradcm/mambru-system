import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { CompraItemFila } from '@/features/compras/components/CompraItemFila'
import { EvidenciaInput } from '@/features/compras/components/EvidenciaInput'
import { useRegistrarCompra } from '@/features/compras/hooks/useCompras'
import { useCotizaciones } from '@/features/compras/hooks/useCotizaciones'
import { useProveedores } from '@/features/compras/hooks/useProveedores'
import { ultimasPorProveedor } from '@/features/compras/lib/comparar'
import { totalCompra } from '@/features/compras/lib/total'
import {
  type CompraForm,
  type CompraFormInput,
  compraFormSchema,
} from '@/features/compras/types/compras.schemas'
import { useMateriales } from '@/features/inventario'
import { formatSoles } from '@/shared/lib/format'
import { Button, Field, Modal, Select } from '@/shared/ui'

const FILA = { material_id: '', cantidad: '', precio_unitario: '' }
const VACIO: CompraFormInput = { proveedor_id: '', items: [FILA] }

/** CUS-07: compra con filas de materiales y total en vivo (el real lo calcula el servidor). */
export function RegistrarCompraModal({
  abierto,
  onCerrar,
}: {
  abierto: boolean
  onCerrar: () => void
}) {
  const registrar = useRegistrarCompra()
  const proveedores = useProveedores()
  const materiales = useMateriales()
  const cotizaciones = useCotizaciones()
  const [evidencia, setEvidencia] = useState<File>()
  const { register, control, handleSubmit, watch, reset, setValue, formState } = useForm<
    CompraFormInput,
    unknown,
    CompraForm
  >({
    resolver: zodResolver(compraFormSchema),
    defaultValues: VACIO,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const { errors } = formState

  useEffect(() => {
    if (abierto) {
      reset(VACIO)
      setEvidencia(undefined)
    }
  }, [abierto, reset])

  const proveedorId = watch('proveedor_id')
  const items = watch('items')
  const proveedor = proveedores.data?.find((p) => p.id === proveedorId)
  const ofrecidos = (materiales.data ?? []).filter(
    (m) => m.activo && proveedor?.materiales.includes(m.id),
  )

  /** Sugiere el precio de la última cotización de este proveedor para el material. */
  const alElegirMaterial = (i: number, materialId: string) => {
    const ultima = ultimasPorProveedor(cotizaciones.data ?? [], materialId).find(
      (c) => c.proveedor.id === proveedorId,
    )
    if (ultima) setValue(`items.${i}.precio_unitario`, String(ultima.precio_unitario))
  }

  const enviar = (datos: CompraForm) =>
    registrar.mutate({ datos, evidencia }, { onSuccess: onCerrar })

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Registrar compra"
      descripcion="El precio se sugiere desde la última cotización del proveedor."
    >
      <form onSubmit={handleSubmit(enviar)} className="flex flex-col gap-5" noValidate>
        <Field label="Proveedor" htmlFor="compra-proveedor" error={errors.proveedor_id?.message}>
          <Select
            id="compra-proveedor"
            invalid={Boolean(errors.proveedor_id)}
            {...register('proveedor_id', { onChange: () => setValue('items', [FILA]) })}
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
        {proveedor && (
          <>
            <ul aria-label="Materiales de la compra" className="flex flex-col gap-3">
              {fields.map((f, i) => (
                <CompraItemFila
                  key={f.id}
                  indice={i}
                  materiales={ofrecidos}
                  valores={items[i] ?? FILA}
                  register={register}
                  errores={errors.items}
                  onMaterial={(id) => alElegirMaterial(i, id)}
                  onQuitar={fields.length > 1 ? () => remove(i) : undefined}
                />
              ))}
            </ul>
            {fields.length < ofrecidos.length && (
              <Button variant="secondary" onClick={() => append(FILA)}>
                <Plus size={16} aria-hidden /> Agregar material
              </Button>
            )}
            {ofrecidos.length === 0 && (
              <p className="text-[13px] text-danger-text">
                Este proveedor no tiene materiales asignados.
              </p>
            )}
          </>
        )}
        <output
          aria-live="polite"
          className="flex items-baseline justify-between rounded-control bg-primary-soft px-4 py-3"
        >
          <span className="text-[13px]">Total</span>
          <span className="text-lg font-semibold tabular-nums">
            {formatSoles(totalCompra(items))}
          </span>
        </output>
        <EvidenciaInput onCambiar={setEvidencia} />
        <div className="flex gap-2">
          <Button type="submit" loading={registrar.isPending} disabled={!proveedor}>
            Registrar compra
          </Button>
          <Button variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
