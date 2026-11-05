import { AlertTriangle } from 'lucide-react'
import { faltantes } from '@/features/produccion/lib/esperados'
import type { MaterialEsperado } from '@/features/produccion/types/produccion.types'
import { formatCantidad } from '@/shared/lib/format'

/** Paso 3: materiales esperados (BR-014) y aviso de faltantes, que no impide crear el lote. */
export function PasoMateriales({ esperados }: { esperados: MaterialEsperado[] }) {
  const sinStock = faltantes(esperados)
  return (
    <div className="flex flex-col gap-4 text-base">
      {sinStock.length > 0 && (
        <div
          role="alert"
          className="flex gap-3 rounded-control bg-warning-soft px-4 py-3 text-warning-text"
        >
          <AlertTriangle size={20} aria-hidden className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Faltan materiales</p>
            <ul>
              {sinStock.map((m) => (
                <li key={m.material_id}>
                  {m.nombre}: faltan {formatCantidad(m.esperado - m.stock)} {m.unidad}
                </li>
              ))}
            </ul>
            <p>Puedes crear el lote igual; el consumo se registrará cuando haya stock.</p>
          </div>
        </div>
      )}
      <ul aria-label="Materiales esperados" className="flex flex-col">
        {esperados.map((m) => (
          <li
            key={m.material_id}
            className="flex items-baseline justify-between gap-3 border-b border-border py-3 last:border-b-0"
          >
            <span>{m.nombre}</span>
            <span className="text-right tabular-nums">
              <span className="block font-semibold">
                {formatCantidad(m.esperado)} {m.unidad}
              </span>
              <span className="block text-[13px] text-muted">hay {formatCantidad(m.stock)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
