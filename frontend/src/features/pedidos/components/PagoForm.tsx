import { useState } from 'react'
import { useRegistrarPago } from '@/features/pedidos/hooks/useVentas'
import { MEDIO_PAGO } from '@/features/pedidos/lib/etiquetas'
import type { MedioPago, PagoRegistrado } from '@/features/pedidos/types/pedidos.types'
import { formatSoles } from '@/shared/lib/format'
import { Button, Field, Input, Select } from '@/shared/ui'

interface PagoFormProps {
  pedidoId: string
  saldo: number
  onRegistrado: (r: PagoRegistrado) => void
}

/** BR-026: 0 < monto ≤ saldo; el servidor emite el comprobante interno. */
export function PagoForm({ pedidoId, saldo, onRegistrado }: PagoFormProps) {
  const pagar = useRegistrarPago(pedidoId)
  const [monto, setMonto] = useState(String(saldo))
  const [medio, setMedio] = useState<MedioPago>('EFECTIVO')
  const n = Number(monto.trim().replace(',', '.'))
  const error =
    !Number.isFinite(n) || n <= 0
      ? 'Debe ser mayor que cero.'
      : n > saldo
        ? `El saldo es ${formatSoles(saldo)}.`
        : undefined

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!error)
          pagar.mutate({ monto: Math.round(n * 100) / 100, medio }, { onSuccess: onRegistrado })
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Monto (S/)"
          htmlFor="pago-monto"
          error={monto ? error : undefined}
          hint={`Saldo: ${formatSoles(saldo)}`}
        >
          <Input
            id="pago-monto"
            inputMode="decimal"
            value={monto}
            invalid={Boolean(monto && error)}
            onChange={(e) => setMonto(e.target.value)}
          />
        </Field>
        <Field label="Medio" htmlFor="pago-medio">
          <Select
            id="pago-medio"
            value={medio}
            onChange={(e) => setMedio(e.target.value as MedioPago)}
          >
            {(Object.keys(MEDIO_PAGO) as MedioPago[]).map((m) => (
              <option key={m} value={m}>
                {MEDIO_PAGO[m]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Button type="submit" size="lg" loading={pagar.isPending} disabled={Boolean(error)}>
        Registrar pago
      </Button>
    </form>
  )
}
