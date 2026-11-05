import { useState } from 'react'
import { useRegistrarConsumo } from '@/features/produccion/hooks/useOperacionesLote'
import type { ConsumoLote } from '@/features/produccion/types/produccion.types'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Input } from '@/shared/ui'

const aNumero = (v: string) => (v.trim() === '' ? Number.NaN : Number(v.trim().replace(',', '.')))

/** CUS-15, BR-015: "Cantidad usada" por material, precargada con lo esperado. Una sola vez. */
export function ConsumoForm({ loteId, consumos }: { loteId: string; consumos: ConsumoLote[] }) {
  const registrar = useRegistrarConsumo(loteId)
  const [usadas, setUsadas] = useState<Record<string, string>>(() =>
    Object.fromEntries(consumos.map((c) => [c.material_id, String(c.cantidad_esperada)])),
  )
  const invalidos = consumos.filter((c) => {
    const n = aNumero(usadas[c.material_id] ?? '')
    return !Number.isFinite(n) || n < 0
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-4 text-base"
      onSubmit={(e) => {
        e.preventDefault()
        if (invalidos.length > 0) return
        registrar.mutate(
          consumos.map((c) => ({
            material_id: c.material_id,
            cantidad_real: aNumero(usadas[c.material_id] ?? ''),
          })),
        )
      }}
    >
      <p className="text-muted">
        Revisa lo que realmente se usó; al registrarlo se descuenta del stock.
      </p>
      <ul className="flex flex-col gap-3">
        {consumos.map((c) => {
          const id = `usada-${c.material_id}`
          const invalido = invalidos.includes(c)
          return (
            <li
              key={c.material_id}
              className="flex flex-col gap-2 rounded-control border border-border p-4"
            >
              <label htmlFor={id} className="flex flex-col">
                <span className="font-semibold">{c.material.nombre}</span>
                <span className="text-muted">
                  Cantidad usada ({c.material.unidad}) · esperado{' '}
                  {formatCantidad(c.cantidad_esperada)}
                </span>
              </label>
              <Input
                id={id}
                inputMode="decimal"
                value={usadas[c.material_id] ?? ''}
                invalid={invalido}
                onChange={(e) => setUsadas((u) => ({ ...u, [c.material_id]: e.target.value }))}
                className="text-lg"
              />
              {invalido && (
                <p role="alert" className="text-danger-text">
                  Escribe un número mayor o igual a cero.
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <Button type="submit" size="lg" loading={registrar.isPending} disabled={invalidos.length > 0}>
        Registrar consumo
      </Button>
    </form>
  )
}
