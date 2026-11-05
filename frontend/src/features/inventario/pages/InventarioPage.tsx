import { History, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useSesion } from '@/features/auth'
import { MaterialDrawer } from '@/features/inventario/components/MaterialDrawer'
import { MaterialesTable } from '@/features/inventario/components/MaterialesTable'
import { MovimientoModal } from '@/features/inventario/components/MovimientoModal'
import { ProductoDrawer } from '@/features/inventario/components/ProductoDrawer'
import { ProductosTable } from '@/features/inventario/components/ProductosTable'
import { useMateriales, useProductos } from '@/features/inventario/hooks/useCatalogo'
import { desdeMaterial, desdeProducto } from '@/features/inventario/lib/item-movimiento'
import type { Material, Producto } from '@/features/inventario/types/inventario.types'
import type { ItemMovimiento } from '@/features/inventario/types/item-movimiento'
import { coincide } from '@/shared/lib/buscar'
import { Button, Card, Input, PageHeader, Tabs } from '@/shared/ui'

type Pestana = 'materiales' | 'productos'

/** CUS-09 a CUS-12: stock de materiales y terminados; movimientos para ambos roles. */
export function InventarioPage() {
  const { perfil } = useSesion()
  const esAdmin = perfil?.rol === 'ADMINISTRADOR'
  const [params, setParams] = useSearchParams()
  const pestana: Pestana = params.get('pestana') === 'productos' ? 'productos' : 'materiales'
  const [busqueda, setBusqueda] = useState('')
  const [movimiento, setMovimiento] = useState<ItemMovimiento | null>(null)
  const [material, setMaterial] = useState<Material | 'nuevo' | null>(null)
  const [producto, setProducto] = useState<Producto | 'nuevo' | null>(null)

  const materiales = useMateriales()
  const productos = useProductos()
  const filtrarMat = materiales.data?.filter((m) => coincide(busqueda, m.codigo, m.nombre))
  const filtrarPrd = productos.data?.filter((p) =>
    coincide(busqueda, p.codigo, p.nombre, p.categoria),
  )
  const vacio = (sinDatos: string, crear: string) =>
    busqueda
      ? { titulo: 'Sin resultados', descripcion: `Nada coincide con "${busqueda}".` }
      : { titulo: sinDatos, descripcion: esAdmin ? crear : undefined }

  return (
    <>
      <PageHeader
        title="Inventario"
        subtitle="Materiales y productos terminados"
        actions={
          <>
            <Link
              to="/inventario/movimientos"
              className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold hover:bg-surface"
            >
              <History size={18} aria-hidden /> Historial
            </Link>
            {esAdmin && (
              <Button
                size="lg"
                onClick={() =>
                  pestana === 'materiales' ? setMaterial('nuevo') : setProducto('nuevo')
                }
              >
                <Plus size={18} aria-hidden />
                {pestana === 'materiales' ? 'Nuevo material' : 'Nuevo producto'}
              </Button>
            )}
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          etiqueta="Tipo de inventario"
          size="lg"
          activa={pestana}
          onCambiar={(p) => setParams(p === 'productos' ? { pestana: p } : {}, { replace: true })}
          tabs={[
            { id: 'materiales', label: 'Materiales', contador: materiales.data?.length },
            { id: 'productos', label: 'Productos terminados', contador: productos.data?.length },
          ]}
        />
        <div className="relative w-full sm:w-72">
          <label htmlFor="buscar-inventario" className="sr-only">
            Buscar por código o nombre
          </label>
          <Search
            size={18}
            aria-hidden
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />
          <Input
            id="buscar-inventario"
            type="search"
            placeholder="Buscar por código o nombre"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-11 text-base"
          />
        </div>
      </div>
      <Card className="p-2 md:p-4">
        {pestana === 'materiales' ? (
          <MaterialesTable
            materiales={filtrarMat}
            cargando={materiales.isPending}
            error={materiales.error?.message ?? null}
            onReintentar={() => materiales.refetch()}
            onMovimiento={(m) => setMovimiento(desdeMaterial(m))}
            onEditar={esAdmin ? setMaterial : undefined}
            vacio={vacio('Aún no hay materiales', 'Crea el primero con "Nuevo material".')}
          />
        ) : (
          <ProductosTable
            productos={filtrarPrd}
            cargando={productos.isPending}
            error={productos.error?.message ?? null}
            onReintentar={() => productos.refetch()}
            onMovimiento={(p) => setMovimiento(desdeProducto(p))}
            vacio={vacio('Aún no hay productos', 'Crea el primero con "Nuevo producto".')}
          />
        )}
      </Card>
      <MovimientoModal item={movimiento} onCerrar={() => setMovimiento(null)} />
      {esAdmin && (
        <>
          <MaterialDrawer material={material} onCerrar={() => setMaterial(null)} />
          <ProductoDrawer producto={producto} onCerrar={() => setProducto(null)} />
        </>
      )}
    </>
  )
}
