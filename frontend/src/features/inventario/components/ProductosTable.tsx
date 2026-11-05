import { Boxes } from 'lucide-react'
import { Link } from 'react-router'
import type { Producto } from '@/features/inventario/types/inventario.types'
import { formatCantidad, formatSoles } from '@/shared/lib/format'
import { Badge, Button, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface ProductosTableProps {
  productos: Producto[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onMovimiento: (producto: Producto) => void
  vacio: { titulo: string; descripcion?: string }
}

const numero = 'tabular-nums text-right'

export function ProductosTable(props: ProductosTableProps) {
  const { productos, cargando, error, onReintentar, onMovimiento, vacio } = props
  const columnas: Columna<Producto>[] = [
    {
      id: 'producto',
      encabezado: 'Producto',
      celda: (p) => (
        <div>
          <Link
            to={`/inventario/productos/${p.id}`}
            className="font-medium underline-offset-4 hover:underline"
          >
            {p.nombre}
          </Link>
          <p className="text-[13px] text-muted">
            {p.codigo} · {p.categoria}
            {!p.activo && (
              <span className="ml-2">
                <Badge>Inactivo</Badge>
              </span>
            )}
          </p>
        </div>
      ),
    },
    {
      id: 'precio',
      encabezado: 'Precio',
      className: numero,
      celda: (p) => formatSoles(p.precio_venta),
    },
    {
      id: 'stock',
      encabezado: 'Stock',
      className: numero,
      celda: (p) => formatCantidad(p.stock_actual),
    },
    {
      id: 'reservado',
      encabezado: 'Reservado',
      className: `${numero} text-muted`,
      celda: (p) => formatCantidad(p.stock_reservado),
    },
    {
      id: 'disponible',
      encabezado: 'Disponible',
      className: numero,
      celda: (p) =>
        p.stock_disponible > 0 ? (
          <span className="font-semibold">{formatCantidad(p.stock_disponible)}</span>
        ) : (
          <Badge tone="warning">Sin disponible</Badge>
        ),
    },
    {
      id: 'acciones',
      encabezado: 'Acciones',
      className: 'text-right',
      celda: (p) => (
        <Button variant="secondary" size="lg" onClick={() => onMovimiento(p)}>
          Movimiento
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      etiqueta="Productos terminados"
      columnas={columnas}
      filas={productos}
      idFila={(p) => p.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      vacio={
        <EmptyState
          icon={<Boxes size={20} />}
          title={vacio.titulo}
          description={vacio.descripcion}
        />
      }
    />
  )
}
