import { MEDIO_PAGO } from '@/features/pedidos/lib/etiquetas'
import type { MedioPago } from '@/features/pedidos/types/pedidos.types'
import { formatSoles } from '@/shared/lib/format'
import { Field, Input, Select, Switch } from '@/shared/ui'

export interface PagoElegido {
  activo: boolean
  monto: string
  medio: MedioPago
}

interface PagoOpcionalProps {
  saldo: number
  pago: PagoElegido
  error?: string
  onCambiar: (pago: PagoElegido) => void
}

/** "Registrar pago" opcional al entregar (BR-026). */
export function PagoOpcional({ saldo, pago, error, onCambiar }: PagoOpcionalProps) {
  return (
    <section className="flex flex-col gap-3">
      <Switch
        label="Registrar pago"
        descripcion={`Saldo del pedido: ${formatSoles(saldo)}`}
        checked={pago.activo}
        onChange={(e) => onCambiar({ ...pago, activo: e.target.checked })}
      />
      {pago.activo && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Monto (S/)" htmlFor="entrega-monto" error={error}>
            <Input
              id="entrega-monto"
              inputMode="decimal"
              value={pago.monto}
              invalid={Boolean(error)}
              onChange={(e) => onCambiar({ ...pago, monto: e.target.value })}
              className="text-lg"
            />
          </Field>
          <Field label="Medio" htmlFor="entrega-medio">
            <Select
              id="entrega-medio"
              value={pago.medio}
              onChange={(e) => onCambiar({ ...pago, medio: e.target.value as MedioPago })}
            >
              {(Object.keys(MEDIO_PAGO) as MedioPago[]).map((m) => (
                <option key={m} value={m}>
                  {MEDIO_PAGO[m]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      )}
    </section>
  )
}
