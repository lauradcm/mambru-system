import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { TipoMovimientoSelector } from '@/features/inventario/components/TipoMovimientoSelector'
import { useRegistrarMovimiento } from '@/features/inventario/hooks/useMovimientos'
import {
  type MovimientoForm,
  type MovimientoFormInput,
  movimientoFormSchema,
} from '@/features/inventario/types/inventario.schemas'
import type { ItemMovimiento } from '@/features/inventario/types/item-movimiento'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Field, Input, Modal } from '@/shared/ui'

interface MovimientoModalProps {
  item: ItemMovimiento | null
  onCerrar: () => void
}

const VACIO: MovimientoFormInput = { tipo: 'ENTRADA', cantidad: '', motivo: '' }

function resultado(tipo: MovimientoForm['tipo'], actual: number, cantidad: number): number {
  if (tipo === 'AJUSTE') return cantidad
  return tipo === 'ENTRADA' ? actual + cantidad : actual - cantidad
}

/** CUS-12: entrada, salida o ajuste por conteo físico; el ajuste exige motivo (BR-010). */
export function MovimientoModal({ item, onCerrar }: MovimientoModalProps) {
  const registrar = useRegistrarMovimiento()
  const form = useForm<MovimientoFormInput, unknown, MovimientoForm>({
    resolver: zodResolver(movimientoFormSchema),
    defaultValues: VACIO,
  })
  const { register, handleSubmit, watch, setValue, reset, formState } = form
  const { errors } = formState

  useEffect(() => {
    if (item) reset(VACIO)
  }, [item, reset])

  const tipo = watch('tipo')
  const cantidad = Number(String(watch('cantidad')).replace(',', '.'))
  const quedara =
    item && Number.isFinite(cantidad) ? resultado(tipo, item.stockActual, cantidad) : null

  const guardar = (datos: MovimientoForm) => {
    if (!item) return
    registrar.mutate({ tipoItem: item.tipoItem, itemId: item.id, datos }, { onSuccess: onCerrar })
  }

  return (
    <Modal
      abierto={item !== null}
      onCerrar={onCerrar}
      titulo="Registrar movimiento"
      descripcion={item?.nombre}
    >
      {item && (
        <form onSubmit={handleSubmit(guardar)} className="flex flex-col gap-5" noValidate>
          <TipoMovimientoSelector
            valor={tipo}
            onCambiar={(t) => setValue('tipo', t, { shouldValidate: formState.isSubmitted })}
          />
          <p className="rounded-control bg-bg px-4 py-3 text-base">
            Stock actual:{' '}
            <strong className="tabular-nums">
              {formatCantidad(item.stockActual)} {item.unidad}
            </strong>
            {item.tipoItem === 'PRODUCTO' && (
              <span className="block text-[13px] text-muted">
                Disponible para salida: {formatCantidad(item.disponible)} {item.unidad}
              </span>
            )}
          </p>
          <Field
            label={
              tipo === 'AJUSTE' ? `Stock contado (${item.unidad})` : `Cantidad (${item.unidad})`
            }
            htmlFor="cantidad"
            error={errors.cantidad?.message}
            hint={
              quedara !== null && !errors.cantidad
                ? `Quedará en ${formatCantidad(quedara)} ${item.unidad}`
                : undefined
            }
          >
            <Input
              id="cantidad"
              inputMode="decimal"
              autoComplete="off"
              invalid={Boolean(errors.cantidad)}
              className="text-base"
              {...register('cantidad')}
            />
          </Field>
          <Field
            label={tipo === 'AJUSTE' ? 'Motivo (obligatorio)' : 'Motivo (opcional)'}
            htmlFor="motivo"
            error={errors.motivo?.message}
          >
            <Input
              id="motivo"
              placeholder={tipo === 'AJUSTE' ? 'Ej.: conteo físico del viernes' : ''}
              invalid={Boolean(errors.motivo)}
              aria-required={tipo === 'AJUSTE'}
              className="text-base"
              {...register('motivo')}
            />
          </Field>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="lg" onClick={onCerrar}>
              Cancelar
            </Button>
            <Button type="submit" size="lg" loading={registrar.isPending}>
              Registrar
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
