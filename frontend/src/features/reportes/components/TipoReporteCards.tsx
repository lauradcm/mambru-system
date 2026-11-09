import { Boxes, ChartColumn, Factory, TriangleAlert } from 'lucide-react'
import type { TipoReporte } from '@/features/reportes/types/reportes.types'
import { cn } from '@/shared/lib/cn'

const TIPOS: { id: TipoReporte; titulo: string; descripcion: string; icono: typeof Boxes }[] = [
  {
    id: 'ventas',
    titulo: 'Ventas',
    descripcion: 'Ingresos y unidades por producto',
    icono: ChartColumn,
  },
  {
    id: 'produccion',
    titulo: 'Producción',
    descripcion: 'Lotes terminados y diferencias',
    icono: Factory,
  },
  {
    id: 'inventario',
    titulo: 'Inventario',
    descripcion: 'Stock, entradas, salidas y ajustes',
    icono: Boxes,
  },
  {
    id: 'mermas',
    titulo: 'Mermas',
    descripcion: 'Pérdidas por ítem y causa',
    icono: TriangleAlert,
  },
]

interface Props {
  activo: TipoReporte
  onCambiar: (tipo: TipoReporte) => void
}

/** CUS-30: el tipo de reporte, como tarjetas seleccionables (un grupo de radio). */
export function TipoReporteCards({ activo, onCambiar }: Props) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <legend className="sr-only">Tipo de reporte</legend>
      {TIPOS.map(({ id, titulo, descripcion, icono: Icono }) => {
        const seleccionado = id === activo
        return (
          <label
            key={id}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-card bg-surface p-4 shadow-card',
              'border-2 transition-colors duration-(--duration-fast) has-focus-visible:outline-2 has-focus-visible:outline-info',
              seleccionado ? 'border-primary' : 'border-transparent hover:border-primary-soft',
            )}
          >
            <input
              type="radio"
              name="tipo-reporte"
              value={id}
              checked={seleccionado}
              onChange={() => onCambiar(id)}
              className="sr-only"
            />
            <span
              className={cn(
                'grid size-11 shrink-0 place-items-center rounded-pill',
                seleccionado ? 'bg-primary text-on-primary' : 'bg-primary-soft text-text',
              )}
            >
              <Icono size={20} aria-hidden />
            </span>
            <span className="flex flex-col">
              <span className="text-base font-semibold">{titulo}</span>
              <span className="text-[13px] text-muted">{descripcion}</span>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
