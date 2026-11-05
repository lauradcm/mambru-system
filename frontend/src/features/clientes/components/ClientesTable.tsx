import { Contact } from 'lucide-react'
import { TipoClienteBadge } from '@/features/clientes/components/TipoClienteBadge'
import { formatTelefono } from '@/features/clientes/lib/telefono'
import type { Cliente } from '@/features/clientes/types/clientes.types'
import { Badge, Button, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface ClientesTableProps {
  clientes: Cliente[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onAbrir: (c: Cliente) => void
  vacio: { titulo: string; descripcion?: string }
}

export function ClientesTable({
  clientes,
  cargando,
  error,
  onReintentar,
  onAbrir,
  vacio,
}: ClientesTableProps) {
  const columnas: Columna<Cliente>[] = [
    {
      id: 'nombre',
      encabezado: 'Cliente',
      celda: (c) => (
        <div>
          <p className="font-medium">{c.nombre}</p>
          {c.direccion && <p className="text-[13px] text-muted">{c.direccion}</p>}
        </div>
      ),
    },
    {
      id: 'telefono',
      encabezado: 'Celular',
      className: 'tabular-nums',
      celda: (c) => formatTelefono(c.telefono),
    },
    { id: 'tipo', encabezado: 'Clasificación', celda: (c) => <TipoClienteBadge tipo={c.tipo} /> },
    {
      id: 'estado',
      encabezado: 'Estado',
      celda: (c) => (c.activo ? <Badge tone="success">Activo</Badge> : <Badge>Inactivo</Badge>),
    },
    {
      id: 'acciones',
      encabezado: 'Acciones',
      className: 'text-right',
      celda: (c) => (
        <Button variant="secondary" onClick={() => onAbrir(c)} aria-label={`Ver ${c.nombre}`}>
          Ver
        </Button>
      ),
    },
  ]
  return (
    <DataTable
      etiqueta="Clientes"
      columnas={columnas}
      filas={clientes}
      idFila={(c) => c.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(c) => (
        <button
          type="button"
          onClick={() => onAbrir(c)}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-left"
        >
          <span>
            <span className="block font-medium">{c.nombre}</span>
            <span className="text-[13px] text-muted tabular-nums">
              {formatTelefono(c.telefono)}
            </span>
          </span>
          <TipoClienteBadge tipo={c.tipo} />
        </button>
      )}
      vacio={
        <EmptyState
          icon={<Contact size={20} />}
          title={vacio.titulo}
          description={vacio.descripcion}
        />
      }
    />
  )
}
