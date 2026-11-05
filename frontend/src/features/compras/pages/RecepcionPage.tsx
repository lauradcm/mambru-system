import { useState } from 'react'
import { PendientesLista } from '@/features/compras/components/PendientesLista'
import { RecepcionForm } from '@/features/compras/components/RecepcionForm'
import { useComprasPendientes } from '@/features/compras/hooks/useRecepcion'
import type { CompraPendiente } from '@/features/compras/types/compras.types'
import { formatFecha } from '@/shared/lib/format'
import { Card, PageHeader } from '@/shared/ui'

/** CUS-08: el Trabajador recibe lo que llegó de una compra. Ninguna vista muestra precios. */
export function RecepcionPage() {
  const pendientes = useComprasPendientes()
  const [elegida, setElegida] = useState<CompraPendiente | null>(null)
  // Al refrescar la lista, se usa la versión actual de la compra elegida.
  const compra = elegida && pendientes.data?.find((c) => c.id === elegida.id)

  if (compra) {
    return (
      <>
        <PageHeader
          title={`Recibir ${compra.codigo}`}
          subtitle={`${compra.proveedor} · ${formatFecha(compra.fecha)}`}
        />
        <Card className="mx-auto max-w-2xl p-4">
          <RecepcionForm key={compra.id} compra={compra} onTerminar={() => setElegida(null)} />
        </Card>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Recepción" subtitle="Compras por recibir" />
      <div className="mx-auto max-w-2xl">
        <PendientesLista
          compras={pendientes.data}
          cargando={pendientes.isPending}
          error={pendientes.error?.message ?? null}
          onReintentar={() => pendientes.refetch()}
          onElegir={setElegida}
        />
      </div>
    </>
  )
}
