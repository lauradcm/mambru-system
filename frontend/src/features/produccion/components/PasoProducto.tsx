import { useProductos } from '@/features/inventario'
import { Field, Input, Select } from '@/shared/ui'

interface PasoProductoProps {
  productoId: string
  cantidad: string
  error?: string
  onProducto: (id: string) => void
  onCantidad: (valor: string) => void
}

/** Paso 1: qué producto y cuántas unidades. */
export function PasoProducto({
  productoId,
  cantidad,
  error,
  onProducto,
  onCantidad,
}: PasoProductoProps) {
  const productos = useProductos()
  return (
    <div className="flex flex-col gap-5 text-base">
      <Field label="Producto" htmlFor="lote-producto">
        <Select
          id="lote-producto"
          value={productoId}
          onChange={(e) => onProducto(e.target.value)}
          className="text-base"
        >
          <option value="">Elige un producto</option>
          {productos.data
            ?.filter((p) => p.activo)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
        </Select>
      </Field>
      <Field label="Cantidad a producir (unid.)" htmlFor="lote-cantidad" error={error}>
        <Input
          id="lote-cantidad"
          inputMode="decimal"
          placeholder="100"
          value={cantidad}
          invalid={Boolean(error)}
          onChange={(e) => onCantidad(e.target.value)}
          className="text-lg"
        />
      </Field>
    </div>
  )
}
