import { ArrowLeft, PackageX } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useSesion } from '@/features/auth'
import { DisenoImpreso } from '@/features/inventario/components/DisenoImpreso'
import { LineaTiempoMovimientos } from '@/features/inventario/components/LineaTiempoMovimientos'
import { MovimientoModal } from '@/features/inventario/components/MovimientoModal'
import { ProductoDrawer } from '@/features/inventario/components/ProductoDrawer'
import { ProductoFicha } from '@/features/inventario/components/ProductoFicha'
import { RecetaEditor } from '@/features/inventario/components/RecetaEditor'
import { useProducto } from '@/features/inventario/hooks/useCatalogo'
import { useMovimientos } from '@/features/inventario/hooks/useMovimientos'
import { desdeProducto } from '@/features/inventario/lib/item-movimiento'
import type { ItemMovimiento } from '@/features/inventario/types/item-movimiento'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

const ULTIMOS = 8

/** CUS-10/CUS-11: ficha, receta, diseño impreso y últimos movimientos de un producto. */
export function ProductoDetallePage() {
  const { id = '' } = useParams()
  const { perfil } = useSesion()
  const esAdmin = perfil?.rol === 'ADMINISTRADOR'
  const producto = useProducto(id)
  const movimientos = useMovimientos({ tipoItem: 'PRODUCTO', itemId: id, pagina: 0 })
  const [movimiento, setMovimiento] = useState<ItemMovimiento | null>(null)
  const [editando, setEditando] = useState(false)

  const volver = (
    <Link
      to="/inventario?pestana=productos"
      className="mb-2 inline-flex h-12 items-center gap-2 rounded-control text-muted hover:text-text"
    >
      <ArrowLeft size={18} aria-hidden /> Productos terminados
    </Link>
  )

  if (producto.error) {
    return (
      <>
        {volver}
        <Card role="alert" className="flex flex-col items-start gap-3">
          <p className="text-danger-text">{producto.error.message}</p>
          <Button variant="secondary" onClick={() => producto.refetch()}>
            Reintentar
          </Button>
        </Card>
      </>
    )
  }
  if (producto.isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }
  if (!producto.data) {
    return (
      <>
        {volver}
        <Card>
          <EmptyState icon={<PackageX size={20} />} title="Este producto no existe" />
        </Card>
      </>
    )
  }

  const p = producto.data
  return (
    <>
      {volver}
      <PageHeader
        title={p.nombre}
        actions={
          <>
            {esAdmin && (
              <Button variant="ghost" size="lg" onClick={() => setEditando(true)}>
                Editar
              </Button>
            )}
            <Button size="lg" onClick={() => setMovimiento(desdeProducto(p))}>
              Registrar movimiento
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <ProductoFicha producto={p} />
          <RecetaEditor productoId={p.id} editable={esAdmin} />
          <DisenoImpreso producto={p} editable={esAdmin} />
        </div>
        <Card title="Últimos movimientos" className="lg:col-span-5">
          <LineaTiempoMovimientos
            movimientos={movimientos.data?.filas.slice(0, ULTIMOS)}
            cargando={movimientos.isPending}
            error={movimientos.error?.message ?? null}
            onReintentar={() => movimientos.refetch()}
          />
          {(movimientos.data?.total ?? 0) > ULTIMOS && (
            <Link
              to={`/inventario/movimientos?tipo=PRODUCTO&item=${p.id}`}
              className="mt-4 inline-flex h-12 items-center font-semibold underline-offset-4 hover:underline"
            >
              Ver todo el historial
            </Link>
          )}
        </Card>
      </div>
      <MovimientoModal item={movimiento} onCerrar={() => setMovimiento(null)} />
      {esAdmin && (
        <ProductoDrawer producto={editando ? p : null} onCerrar={() => setEditando(false)} />
      )}
    </>
  )
}
