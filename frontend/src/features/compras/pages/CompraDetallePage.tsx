import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { CompraItemsTabla } from '@/features/compras/components/CompraItemsTabla'
import { EstadoCompraBadge } from '@/features/compras/components/EstadoCompraBadge'
import { Evidencia } from '@/features/compras/components/Evidencia'
import { RecepcionesLista } from '@/features/compras/components/RecepcionesLista'
import { useCompra } from '@/features/compras/hooks/useCompras'
import { SECCIONES } from '@/shared/config/navigation'
import { formatFecha, formatSoles } from '@/shared/lib/format'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-07 y CUS-08: ítems, recepciones y evidencia de una compra. */
export function CompraDetallePage() {
  const { id = '' } = useParams()
  const compra = useCompra(id)
  const volver = (
    <Link
      to={SECCIONES.compras.path}
      className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold hover:bg-surface"
    >
      <ArrowLeft size={18} aria-hidden /> Compras
    </Link>
  )

  if (compra.isPending) return <Skeleton className="h-96 w-full" />
  if (compra.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12">
        <p className="text-danger-text">{compra.error.message}</p>
        <Button variant="secondary" onClick={() => compra.refetch()}>
          Reintentar
        </Button>
      </div>
    )
  }
  if (!compra.data) return <EmptyState title="La compra no existe" action={volver} />
  const c = compra.data

  return (
    <>
      <PageHeader
        title={`Compra ${c.codigo}`}
        subtitle={`${c.proveedor.razon_social} · ${formatFecha(c.fecha)}`}
        actions={volver}
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="flex flex-col gap-4 p-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <EstadoCompraBadge estado={c.estado} />
            <p className="text-lg font-semibold tabular-nums">Total {formatSoles(c.total)}</p>
          </div>
          <CompraItemsTabla items={c.items} />
          <Evidencia path={c.evidencia_path} titulo={`Evidencia de ${c.codigo}`} />
        </Card>
        <Card className="flex flex-col gap-3 p-4 lg:col-span-4">
          <h2 className="font-semibold">Recepciones</h2>
          <RecepcionesLista recepciones={c.recepciones} items={c.items} />
        </Card>
      </div>
    </>
  )
}
