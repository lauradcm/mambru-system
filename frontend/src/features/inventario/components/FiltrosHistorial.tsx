import { useMateriales, useProductos } from '@/features/inventario/hooks/useCatalogo'
import type { FiltrosMovimientos, TipoItem } from '@/features/inventario/types/inventario.types'
import { Button, Field, Input, Select } from '@/shared/ui'

type Filtros = Omit<FiltrosMovimientos, 'pagina'>

interface FiltrosHistorialProps {
  filtros: Filtros
  onCambiar: (filtros: Filtros) => void
  errorFechas?: string
}

export function FiltrosHistorial({ filtros, onCambiar, errorFechas }: FiltrosHistorialProps) {
  const materiales = useMateriales()
  const productos = useProductos()
  const items = filtros.tipoItem === 'PRODUCTO' ? productos.data : materiales.data
  const hayFiltros = Object.values(filtros).some(Boolean)

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[10rem_1fr_10rem_10rem_auto] lg:items-start">
      <Field label="Tipo" htmlFor="f-tipo">
        <Select
          id="f-tipo"
          value={filtros.tipoItem ?? ''}
          onChange={(e) =>
            onCambiar({
              ...filtros,
              tipoItem: (e.target.value || undefined) as TipoItem | undefined,
              itemId: undefined,
            })
          }
        >
          <option value="">Todos</option>
          <option value="MATERIAL">Materiales</option>
          <option value="PRODUCTO">Productos</option>
        </Select>
      </Field>
      <Field
        label={filtros.tipoItem === 'PRODUCTO' ? 'Producto' : 'Material'}
        htmlFor="f-item"
        hint={filtros.tipoItem ? undefined : 'Elige primero el tipo.'}
      >
        <Select
          id="f-item"
          value={filtros.itemId ?? ''}
          disabled={!filtros.tipoItem}
          onChange={(e) => onCambiar({ ...filtros, itemId: e.target.value || undefined })}
        >
          <option value="">Todos</option>
          {items?.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nombre}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Desde" htmlFor="f-desde" error={errorFechas}>
        <Input
          id="f-desde"
          type="date"
          value={filtros.desde ?? ''}
          invalid={Boolean(errorFechas)}
          onChange={(e) => onCambiar({ ...filtros, desde: e.target.value || undefined })}
        />
      </Field>
      <Field label="Hasta" htmlFor="f-hasta">
        <Input
          id="f-hasta"
          type="date"
          value={filtros.hasta ?? ''}
          onChange={(e) => onCambiar({ ...filtros, hasta: e.target.value || undefined })}
        />
      </Field>
      <Button
        variant="ghost"
        size="lg"
        className="lg:mt-6"
        disabled={!hayFiltros}
        onClick={() => onCambiar({})}
      >
        Limpiar filtros
      </Button>
    </div>
  )
}
