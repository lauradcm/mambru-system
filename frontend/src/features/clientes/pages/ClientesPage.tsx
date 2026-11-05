import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { useSesion } from '@/features/auth'
import { ClienteDrawer } from '@/features/clientes/components/ClienteDrawer'
import { ClientesTable } from '@/features/clientes/components/ClientesTable'
import { useClientes } from '@/features/clientes/hooks/useClientes'
import type { Cliente } from '@/features/clientes/types/clientes.types'
import { coincide } from '@/shared/lib/buscar'
import { Button, Card, Input, PageHeader } from '@/shared/ui'

/** CUS-20/21: clientes con búsqueda; la clasificación solo la cambia el Administrador. */
export function ClientesPage() {
  const { perfil } = useSesion()
  const esAdmin = perfil?.rol === 'ADMINISTRADOR'
  const clientes = useClientes()
  const [busqueda, setBusqueda] = useState('')
  const [abierto, setAbierto] = useState<Cliente | 'nuevo' | null>(null)
  const filas = clientes.data?.filter((c) => coincide(busqueda, c.nombre, c.telefono, c.direccion))

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Mayoristas y minoristas"
        actions={
          <Button size="lg" onClick={() => setAbierto('nuevo')}>
            <Plus size={18} aria-hidden /> Nuevo cliente
          </Button>
        }
      />
      <div className="relative mb-4 w-full sm:w-80">
        <label htmlFor="buscar-cliente" className="sr-only">
          Buscar por nombre, celular o dirección
        </label>
        <Search
          size={18}
          aria-hidden
          className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        />
        <Input
          id="buscar-cliente"
          type="search"
          placeholder="Buscar por nombre o celular"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="pl-11"
        />
      </div>
      <Card className="p-2 md:p-4">
        <ClientesTable
          clientes={filas}
          cargando={clientes.isPending}
          error={clientes.error?.message ?? null}
          onReintentar={() => clientes.refetch()}
          onAbrir={setAbierto}
          vacio={
            busqueda
              ? { titulo: 'Sin resultados', descripcion: `Nada coincide con "${busqueda}".` }
              : {
                  titulo: 'Aún no hay clientes',
                  descripcion: 'Registra el primero con "Nuevo cliente".',
                }
          }
        />
      </Card>
      <ClienteDrawer cliente={abierto} esAdmin={esAdmin} onCerrar={() => setAbierto(null)} />
    </>
  )
}
