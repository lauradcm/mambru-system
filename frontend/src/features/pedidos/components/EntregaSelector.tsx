import type { UseFormRegister } from 'react-hook-form'
import type { PedidoFormInput } from '@/features/pedidos/types/pedidos.schemas'
import { cn } from '@/shared/lib/cn'
import { fechaHoy } from '@/shared/lib/format'
import { Field, Input } from '@/shared/ui'

interface EntregaSelectorProps {
  tipo: PedidoFormInput['tipo_entrega']
  register: UseFormRegister<PedidoFormInput>
  errorFecha?: string
}

/** BR-023: entrega inmediata (va primero en el tablero) o programada con fecha. */
export function EntregaSelector({ tipo, register, errorFecha }: EntregaSelectorProps) {
  const opciones = [
    { valor: 'INMEDIATA', titulo: 'Inmediata', detalle: 'Se alista primero.' },
    { valor: 'PROGRAMADA', titulo: 'Programada', detalle: 'Para una fecha.' },
  ] as const
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1.5 text-[13px] font-medium">Entrega</legend>
      <div className="grid grid-cols-2 gap-3">
        {opciones.map((o) => (
          <label
            key={o.valor}
            className={cn(
              'flex min-h-14 cursor-pointer items-center gap-3 rounded-control border-2 px-4 py-2',
              tipo === o.valor ? 'border-primary bg-primary-soft' : 'border-border',
            )}
          >
            <input
              type="radio"
              value={o.valor}
              className="size-5 accent-primary"
              {...register('tipo_entrega')}
            />
            <span>
              <span className="block font-semibold">{o.titulo}</span>
              <span className="block text-[13px] text-muted">{o.detalle}</span>
            </span>
          </label>
        ))}
      </div>
      {tipo === 'PROGRAMADA' && (
        <Field label="Fecha de entrega" htmlFor="pedido-fecha" error={errorFecha}>
          <Input
            id="pedido-fecha"
            type="date"
            min={fechaHoy()}
            invalid={Boolean(errorFecha)}
            {...register('fecha_entrega')}
          />
        </Field>
      )}
    </fieldset>
  )
}
