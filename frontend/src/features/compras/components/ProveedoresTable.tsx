import { Truck } from 'lucide-react'
import type { Proveedor } from '@/features/compras/types/compras.types'
import { Badge, Button, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface ProveedoresTableProps {
  proveedores: Proveedor[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onEditar: (p: Proveedor) => void
  onCambiarEstado: (p: Proveedor) => void
  vacio: { titulo: string; descripcion?: string }
}

function Estado({ activo }: { activo: boolean }) {
  return <Badge tone={activo ? 'success' : 'neutral'}>{activo ? 'Activo' : 'Inactivo'}</Badge>
}

function Acciones({
  p,
  onEditar,
  onCambiarEstado,
}: { p: Proveedor } & Pick<ProveedoresTableProps, 'onEditar' | 'onCambiarEstado'>) {
  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="secondary"
        onClick={() => onEditar(p)}
        aria-label={`Editar ${p.razon_social}`}
      >
        Editar
      </Button>
      <Button variant="ghost" onClick={() => onCambiarEstado(p)}>
        {p.activo ? 'Desactivar' : 'Activar'}
      </Button>
    </div>
  )
}

export function ProveedoresTable(props: ProveedoresTableProps) {
  const { proveedores, cargando, error, onReintentar, onEditar, onCambiarEstado, vacio } = props
  const columnas: Columna<Proveedor>[] = [
    {
      id: 'proveedor',
      encabezado: 'Proveedor',
      celda: (p) => (
        <div>
          <p className="font-medium">{p.razon_social}</p>
          <p className="text-[13px] text-muted tabular-nums">RUC {p.ruc ?? '—'}</p>
        </div>
      ),
    },
    {
      id: 'contacto',
      encabezado: 'Contacto',
      celda: (p) => (
        <div className="text-[13px]">
          <p>{p.contacto_nombre ?? '—'}</p>
          <p className="text-muted">{[p.telefono, p.correo].filter(Boolean).join(' · ')}</p>
        </div>
      ),
    },
    {
      id: 'materiales',
      encabezado: 'Materiales',
      className: 'tabular-nums',
      celda: (p) => p.materiales.length,
    },
    { id: 'estado', encabezado: 'Estado', celda: (p) => <Estado activo={p.activo} /> },
    {
      id: 'acciones',
      encabezado: 'Acciones',
      className: 'text-right',
      celda: (p) => <Acciones p={p} onEditar={onEditar} onCambiarEstado={onCambiarEstado} />,
    },
  ]

  return (
    <DataTable
      etiqueta="Proveedores"
      columnas={columnas}
      filas={proveedores}
      idFila={(p) => p.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(p) => (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">{p.razon_social}</p>
              <p className="text-[13px] text-muted">
                RUC {p.ruc ?? '—'} · {p.materiales.length} materiales
              </p>
            </div>
            <Estado activo={p.activo} />
          </div>
          <Acciones p={p} onEditar={onEditar} onCambiarEstado={onCambiarEstado} />
        </div>
      )}
      vacio={
        <EmptyState
          icon={<Truck size={20} />}
          title={vacio.titulo}
          description={vacio.descripcion}
        />
      }
    />
  )
}
