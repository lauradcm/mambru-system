import { useState } from 'react'
import { useRegistrarProduccion } from '@/features/produccion/hooks/useOperacionesLote'
import { calcularDiferencia } from '@/features/produccion/lib/diferencia'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Field, Input } from '@/shared/ui'

interface ProduccionFormProps {
  loteId: string
  planificada: number
  onMerma: () => void
}

/** CUS-16, BR-016: cantidad elaborada con la diferencia en vivo; causa si es menor. */
export function ProduccionForm({ loteId, planificada, onMerma }: ProduccionFormProps) {
  const registrar = useRegistrarProduccion(loteId)
  const [elaborada, setElaborada] = useState('')
  const [causa, setCausa] = useState('')
  const [intento, setIntento] = useState(false)
  const { elaborada: n, diferencia, pideCausa } = calcularDiferencia(planificada, elaborada)
  const faltaCausa = pideCausa && causa.trim() === ''

  return (
    <form
      noValidate
      className="flex flex-col gap-4 text-base"
      onSubmit={(e) => {
        e.preventDefault()
        setIntento(true)
        if (n === null || faltaCausa) return
        registrar.mutate({ cantidad_producida: n, causa_diferencia: causa.trim() })
      }}
    >
      <Field
        label="Cantidad elaborada (unid.)"
        htmlFor="elaborada"
        error={intento && n === null ? 'Escribe un número mayor o igual a cero.' : undefined}
        hint={`Planificado: ${formatCantidad(planificada)}`}
      >
        <Input
          id="elaborada"
          inputMode="decimal"
          value={elaborada}
          invalid={intento && n === null}
          onChange={(e) => setElaborada(e.target.value)}
          className="text-lg"
        />
      </Field>
      <output
        htmlFor="elaborada"
        aria-live="polite"
        className="flex items-baseline justify-between rounded-control bg-bg px-4 py-3"
      >
        <span>Diferencia</span>
        <span className="text-lg font-semibold tabular-nums">
          {diferencia === null
            ? '—'
            : diferencia === 0
              ? 'Sin diferencia'
              : diferencia > 0
                ? `Faltan ${formatCantidad(diferencia)}`
                : `Sobran ${formatCantidad(-diferencia)}`}
        </span>
      </output>
      {pideCausa && (
        <>
          <Field
            label="Causa"
            htmlFor="causa"
            error={intento && faltaCausa ? 'Indica por qué se elaboró menos.' : undefined}
          >
            <Input
              id="causa"
              value={causa}
              invalid={intento && faltaCausa}
              onChange={(e) => setCausa(e.target.value)}
              placeholder="Ej.: 5 bolsas mal pegadas"
            />
          </Field>
          <Button size="lg" variant="secondary" onClick={onMerma}>
            Registrar merma
          </Button>
        </>
      )}
      <Button type="submit" size="lg" loading={registrar.isPending}>
        Registrar producción
      </Button>
    </form>
  )
}
