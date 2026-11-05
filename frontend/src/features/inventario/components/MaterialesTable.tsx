import { Package } from 'lucide-react'
import { NivelStock } from '@/features/inventario/components/NivelStock'
import type { Material } from '@/features/inventario/types/inventario.types'
import { formatCantidad } from '@/shared/lib/format'
import { Badge, Button, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface MaterialesTableProps {
  materiales: Material[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onMovimiento: (material: Material) => void
  /** Solo para el Administrador. */
  onEditar?: (material: Material) => void
  vacio: { titulo: string; descripcion?: string }
}

export function MaterialesTable(props: MaterialesTableProps) {
  const { materiales, cargando, error, onReintentar, onMovimiento, onEditar, vacio } = props
  const columnas: Columna<Material>[] = [
    {
      id: 'material',
      encabezado: 'Material',
      celda: (m) => (
        <div>
          <p className="font-medium">{m.nombre}</p>
          <p className="text-[13px] text-muted">
            {m.codigo}
            {!m.activo && (
              <span className="ml-2">
                <Badge>Inactivo</Badge>
              </span>
            )}
          </p>
        </div>
      ),
    },
    {
      id: 'stock',
      encabezado: 'Stock',
      celda: (m) => <NivelStock stock={m.stock_actual} minimo={m.stock_minimo} unidad={m.unidad} />,
    },
    {
      id: 'minimo',
      encabezado: 'Mínimo',
      className: 'tabular-nums text-muted',
      celda: (m) => `${formatCantidad(m.stock_minimo)} ${m.unidad}`,
    },
    {
      id: 'acciones',
      encabezado: 'Acciones',
      className: 'text-right',
      celda: (m) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="lg" onClick={() => onMovimiento(m)}>
            Movimiento
          </Button>
          {onEditar && (
            <Button
              variant="ghost"
              size="lg"
              onClick={() => onEditar(m)}
              aria-label={`Editar ${m.nombre}`}
            >
              Editar
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <DataTable
      etiqueta="Materiales"
      columnas={columnas}
      filas={materiales}
      idFila={(m) => m.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      tarjeta={(m) => (
        <div className="flex flex-col gap-3">
          <div>
            <p className="font-medium">{m.nombre}</p>
            <p className="text-[13px] text-muted">
              {m.codigo} · mínimo {formatCantidad(m.stock_minimo)} {m.unidad}
              {!m.activo && ' · Inactivo'}
            </p>
          </div>
          <NivelStock stock={m.stock_actual} minimo={m.stock_minimo} unidad={m.unidad} />
          <div className="flex gap-2">
            <Button variant="secondary" size="lg" fullWidth onClick={() => onMovimiento(m)}>
              Registrar movimiento
            </Button>
            {onEditar && (
              <Button
                variant="ghost"
                size="lg"
                onClick={() => onEditar(m)}
                aria-label={`Editar ${m.nombre}`}
              >
                Editar
              </Button>
            )}
          </div>
        </div>
      )}
      vacio={
        <EmptyState
          icon={<Package size={20} />}
          title={vacio.titulo}
          description={vacio.descripcion}
        />
      }
    />
  )
}
