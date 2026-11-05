import { Trash2 } from 'lucide-react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { disponibilidad } from '@/features/pedidos/lib/disponibilidad'
import type { PedidoFormInput } from '@/features/pedidos/types/pedidos.schemas'
import { cn } from '@/shared/lib/cn'
import { formatSoles } from '@/shared/lib/format'
import { Field, Input, Select } from '@/shared/ui'

export interface ProductoVenta {
  id: string
  nombre: string
  precio_venta: number
  stock_disponible: number
}

interface PedidoItemFilaProps {
  indice: number
  productos: ProductoVenta[]
  valores: PedidoFormInput['items'][number]
  register: UseFormRegister<PedidoFormInput>
  errores?: FieldErrors<PedidoFormInput>['items']
  onQuitar?: () => void
}

/** Producto, cantidad y disponibilidad en vivo desde v_stock_productos. */
export function PedidoItemFila({
  indice: i,
  productos,
  valores,
  register,
  errores,
  onQuitar,
}: PedidoItemFilaProps) {
  const error = errores?.[i]
  const producto = productos.find((p) => p.id === valores.producto_id)
  const n = Number(String(valores.cantidad).trim().replace(',', '.'))
  const valido = Number.isFinite(n) && n > 0
  const estado = producto && valido ? disponibilidad(producto.stock_disponible, n) : null

  return (
    <li className="flex flex-col gap-3 rounded-control border border-border p-3">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field
            label={`Producto ${i + 1}`}
            htmlFor={`pi-${i}-producto`}
            error={error?.producto_id?.message}
          >
            <Select
              id={`pi-${i}-producto`}
              invalid={Boolean(error?.producto_id)}
              {...register(`items.${i}.producto_id`)}
            >
              <option value="">Elige un producto</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {onQuitar && (
          <button
            type="button"
            onClick={onQuitar}
            aria-label={`Quitar producto ${i + 1}`}
            className="grid size-12 shrink-0 place-items-center rounded-control text-danger-text hover:bg-danger-soft"
          >
            <Trash2 size={18} aria-hidden />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Cantidad (unid.)"
          htmlFor={`pi-${i}-cantidad`}
          error={error?.cantidad?.message}
        >
          <Input
            id={`pi-${i}-cantidad`}
            inputMode="decimal"
            invalid={Boolean(error?.cantidad)}
            {...register(`items.${i}.cantidad`)}
          />
        </Field>
        <p className="flex flex-col items-end justify-end pb-3 text-[13px]">
          <span className="text-muted">
            {producto ? `${formatSoles(producto.precio_venta)} c/u` : 'Subtotal'}
          </span>
          <span className="font-semibold tabular-nums">
            {formatSoles(producto && valido ? n * producto.precio_venta : 0)}
          </span>
        </p>
      </div>
      {estado && (
        <p
          aria-live="polite"
          className={cn(
            'rounded-control px-3 py-2 text-[13px] font-medium',
            estado.tono === 'success'
              ? 'bg-success-soft text-success-text'
              : 'bg-warning-soft text-warning-text',
          )}
        >
          {estado.texto}
        </p>
      )}
    </li>
  )
}
