import { PackageCheck } from 'lucide-react'
import type { CompraItem, Recepcion } from '@/features/compras/types/compras.types'
import { formatCantidad, formatFechaHora } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui'

interface RecepcionesListaProps {
  recepciones: Recepcion[]
  items: CompraItem[]
}

/** Recepciones de la compra, la más reciente primero, con la observación si hubo exceso. */
export function RecepcionesLista({ recepciones, items }: RecepcionesListaProps) {
  if (recepciones.length === 0) {
    return <EmptyState icon={<PackageCheck size={20} />} title="Aún no se recibió nada" />
  }
  const material = (id: string) => items.find((i) => i.material.id === id)?.material

  return (
    <ol className="flex flex-col gap-3">
      {recepciones.map((r) => (
        <li key={r.id} className="rounded-control border border-border p-3">
          <p className="text-[13px] text-muted">{formatFechaHora(r.creado_en)}</p>
          <ul className="mt-1">
            {r.items.map((ri) => {
              const m = material(ri.material_id)
              return (
                <li key={ri.material_id} className="flex justify-between gap-2">
                  <span>{m?.nombre ?? 'Material'}</span>
                  <span className="font-medium tabular-nums">
                    {formatCantidad(ri.cantidad)} {m?.unidad}
                  </span>
                </li>
              )
            })}
          </ul>
          {r.observacion && (
            <p className="mt-2 rounded-control bg-warning-soft px-3 py-2 text-[13px] text-warning-text">
              {r.observacion}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
