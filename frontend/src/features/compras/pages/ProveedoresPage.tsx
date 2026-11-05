import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { ComprasNav } from '@/features/compras/components/ComprasNav'
import { ProveedorDrawer } from '@/features/compras/components/ProveedorDrawer'
import { ProveedoresTable } from '@/features/compras/components/ProveedoresTable'
import { useCambiarEstadoProveedor, useProveedores } from '@/features/compras/hooks/useProveedores'
import type { Proveedor } from '@/features/compras/types/compras.types'
import { coincide } from '@/shared/lib/buscar'
import { Button, Card, Input, PageHeader } from '@/shared/ui'

/** CUS-04: proveedores con búsqueda, alta, edición y desactivación. */
export function ProveedoresPage() {
  const proveedores = useProveedores()
  const cambiarEstado = useCambiarEstadoProveedor()
  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState<Proveedor | 'nuevo' | null>(null)
  const filas = proveedores.data?.filter((p) =>
    coincide(busqueda, p.razon_social, p.ruc, p.contacto_nombre),
  )

  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Proveedores y los materiales que ofrecen"
        actions={
          <Button size="lg" onClick={() => setEditando('nuevo')}>
            <Plus size={18} aria-hidden /> Nuevo proveedor
          </Button>
        }
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <ComprasNav />
        <div className="relative mb-4 w-full sm:w-72">
          <label htmlFor="buscar-proveedor" className="sr-only">
            Buscar por razón social, RUC o contacto
          </label>
          <Search
            size={18}
            aria-hidden
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />
          <Input
            id="buscar-proveedor"
            type="search"
            placeholder="Buscar por razón social o RUC"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-11"
          />
        </div>
      </div>
      <Card className="p-2 md:p-4">
        <ProveedoresTable
          proveedores={filas}
          cargando={proveedores.isPending}
          error={proveedores.error?.message ?? null}
          onReintentar={() => proveedores.refetch()}
          onEditar={setEditando}
          onCambiarEstado={(p) => cambiarEstado.mutate(p)}
          vacio={
            busqueda
              ? { titulo: 'Sin resultados', descripcion: `Nada coincide con "${busqueda}".` }
              : {
                  titulo: 'Aún no hay proveedores',
                  descripcion: 'Crea el primero con "Nuevo proveedor".',
                }
          }
        />
      </Card>
      <ProveedorDrawer proveedor={editando} onCerrar={() => setEditando(null)} />
    </>
  )
}
