import { PackageCheck } from 'lucide-react'
import { EstadoCompraBadge } from '@/features/compras/components/EstadoCompraBadge'
import type { CompraPendiente } from '@/features/compras/types/compras.types'
import { formatFecha } from '@/shared/lib/format'
import { Button, EmptyState, Skeleton } from '@/shared/ui'

interface PendientesListaProps {
  compras: CompraPendiente[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onElegir: (compra: CompraPendiente) => void
}

/** Compras por recibir, de la más antigua a la más nueva. Sin precios (RNF-02). */
export function PendientesLista(props: PendientesListaProps) {
  const { compras, cargando, error, onReintentar, onElegir } = props
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-base text-danger-text">{error}</p>
        <Button variant="secondary" size="lg" onClick={onReintentar}>
          Reintentar
        </Button>
      </div>
    )
  }
  if (cargando || !compras) {
    return (
      <div aria-busy className="flex flex-col gap-3">
        {[1, 2].map((n) => (
          <Skeleton key={n} className="h-28 w-full" />
        ))}
      </div>
    )
  }
  if (compras.length === 0) {
    return (
      <EmptyState
        icon={<PackageCheck size={20} />}
        title="No hay compras por recibir"
        description="Cuando el Administrador registre una compra, aparecerá aquí."
      />
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {compras.map((c) => (
        <li
          key={c.id}
          className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-1 text-base">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{c.codigo}</span>
              <EstadoCompraBadge estado={c.estado} />
            </div>
            <p>{c.proveedor}</p>
            <p className="text-muted">
              {formatFecha(c.fecha)} · {c.items.length}{' '}
              {c.items.length === 1 ? 'material' : 'materiales'}
            </p>
          </div>
          <Button size="lg" onClick={() => onElegir(c)} aria-label={`Recibir ${c.codigo}`}>
            Recibir
          </Button>
        </li>
      ))}
    </ul>
  )
}
