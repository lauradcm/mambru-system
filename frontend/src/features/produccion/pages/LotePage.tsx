import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ConsumoForm } from '@/features/produccion/components/ConsumoForm'
import { EstadoLoteBadge } from '@/features/produccion/components/EstadoLoteBadge'
import { LoteResumenFinal } from '@/features/produccion/components/LoteResumenFinal'
import { MermaModal } from '@/features/produccion/components/MermaModal'
import { ProduccionForm } from '@/features/produccion/components/ProduccionForm'
import { useLote } from '@/features/produccion/hooks/useProduccion'
import { ORIGEN_LOTE } from '@/features/produccion/lib/etiquetas'
import { SECCIONES } from '@/shared/config/navigation'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-15 a CUS-17: el lote avanza consumo → producción; terminado, muestra su resumen. */
export function LotePage() {
  const { id = '' } = useParams()
  const lote = useLote(id)
  const [merma, setMerma] = useState(false)
  const volver = (
    <Link
      to={SECCIONES.produccion.path}
      className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold hover:bg-surface"
    >
      <ArrowLeft size={18} aria-hidden /> Producción
    </Link>
  )

  if (lote.isPending) return <Skeleton className="h-96 w-full" />
  if (lote.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12">
        <p className="text-danger-text">{lote.error.message}</p>
        <Button variant="secondary" onClick={() => lote.refetch()}>
          Reintentar
        </Button>
      </div>
    )
  }
  if (!lote.data) return <EmptyState title="El lote no existe" action={volver} />
  const l = lote.data
  const conConsumo = l.consumos.every((c) => c.cantidad_real !== null)
  const etapa =
    l.estado === 'TERMINADO' ? 'Resumen' : conConsumo ? 'Registrar producción' : 'Registrar consumo'

  return (
    <>
      <PageHeader
        title={`Lote ${l.numero}`}
        subtitle={`${l.producto.nombre} · ${formatCantidad(l.cantidad_planificada)} unid. · ${ORIGEN_LOTE[l.origen]}`}
        actions={volver}
      />
      <Card className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{etapa}</h2>
          <EstadoLoteBadge estado={l.estado} />
        </div>
        {l.estado === 'TERMINADO' ? (
          <LoteResumenFinal lote={l} />
        ) : conConsumo ? (
          <ProduccionForm
            loteId={l.id}
            planificada={l.cantidad_planificada}
            onMerma={() => setMerma(true)}
          />
        ) : (
          <ConsumoForm key={l.id} loteId={l.id} consumos={l.consumos} />
        )}
      </Card>
      <MermaModal lote={l} abierto={merma} onCerrar={() => setMerma(false)} />
    </>
  )
}
