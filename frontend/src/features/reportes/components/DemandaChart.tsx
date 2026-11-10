import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PuntoGrafico } from '@/features/reportes/lib/demanda'
import { formatCantidad } from '@/shared/lib/format'

interface Props {
  datos: PuntoGrafico[]
  meta: number | null
}

function Detalle({ active, payload }: { active?: boolean; payload?: { payload: PuntoGrafico }[] }) {
  const p = payload?.[0]?.payload
  if (!active || !p) return null
  return (
    <div className="rounded-control bg-surface px-3 py-2 text-[13px] shadow-pop">
      <p className="mb-1 font-medium capitalize">{p.etiqueta}</p>
      {p.real !== null && <p className="tabular-nums">Vendido: {formatCantidad(p.real)}</p>}
      {p.estimado !== null && (
        <p className="tabular-nums">Estimado: {formatCantidad(p.estimado)}</p>
      )}
    </div>
  )
}

/** CUS-33: ventas reales (línea), estimado por promedio móvil (punteada) y meta mensual. */
export function DemandaChart({ datos, meta }: Props) {
  return (
    <figure className="flex flex-col gap-3">
      <ul aria-label="Leyenda" className="flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
        <li className="flex items-center gap-2">
          <span aria-hidden className="w-5 border-t-2 border-primary" /> Vendido
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="w-5 border-t-2 border-dashed border-text" /> Estimado (3
          meses)
        </li>
        {meta !== null && (
          <li className="flex items-center gap-2">
            <span aria-hidden className="w-5 border-t-2 border-dotted border-info" /> Meta mensual
          </li>
        )}
      </ul>
      <div
        className="h-80"
        role="img"
        aria-label="Gráfico de ventas reales y demanda estimada por mes; los valores están en la tabla."
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="etiqueta"
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              minTickGap={8}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={48}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<Detalle />} cursor={{ stroke: 'var(--color-border)' }} />
            {meta !== null && (
              <ReferenceLine
                y={meta}
                stroke="var(--color-info)"
                strokeWidth={2}
                strokeDasharray="2 4"
                ifOverflow="extendDomain"
              />
            )}
            <Line
              type="monotone"
              dataKey="real"
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={{
                r: 4,
                fill: 'var(--color-primary)',
                stroke: 'var(--color-surface)',
                strokeWidth: 2,
              }}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="estimado"
              stroke="var(--color-text)"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
