import {
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Avance } from '@/features/produccion/types/produccion.types'
import { formatCantidad } from '@/shared/lib/format'

const ANCHO_BARRA = 36

/** La meta de cada producto, como un trazo punteado a la altura de la meta sobre su barra. */
function MarcaMeta({ cx, cy }: { cx?: number; cy?: number }) {
  if (cx === undefined || cy === undefined) return null
  const mitad = ANCHO_BARRA / 2 + 6
  return (
    <line
      x1={cx - mitad}
      x2={cx + mitad}
      y1={cy}
      y2={cy}
      stroke="var(--color-text)"
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  )
}

function Detalle({ active, payload }: { active?: boolean; payload?: { payload: Avance }[] }) {
  const a = payload?.[0]?.payload
  if (!active || !a) return null
  return (
    <div className="rounded-control bg-surface px-3 py-2 text-[13px] shadow-pop">
      <p className="mb-1 font-medium">{a.nombre}</p>
      <p className="tabular-nums">Producido: {formatCantidad(a.producido)}</p>
      <p className="tabular-nums">Meta: {a.meta === null ? 'sin meta' : formatCantidad(a.meta)}</p>
      {a.porcentaje !== null && (
        <p className="font-medium tabular-nums">{a.porcentaje}% de la meta</p>
      )}
    </div>
  )
}

/** CUS-19, BR-019: producido (barras `primary`) frente a la meta (trazo punteado). */
export function AvanceChart({ datos }: { datos: Avance[] }) {
  return (
    <figure className="flex flex-col gap-3">
      <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 text-[13px]">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-pill bg-primary" /> Producido
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="w-4 border-t-2 border-dashed border-text" /> Meta
        </li>
      </ul>
      <div
        className="h-72"
        role="img"
        aria-label="Gráfico de barras del producido frente a la meta por producto; los valores están en la lista."
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="nombre"
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              tickFormatter={(n: string) => (n.length > 14 ? `${n.slice(0, 13)}…` : n)}
              interval={0}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={48}
              tick={{ fill: 'var(--color-muted)', fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<Detalle />} cursor={{ fill: 'var(--color-bg)' }} />
            <Bar
              dataKey="producido"
              fill="var(--color-primary)"
              radius={[8, 8, 0, 0]}
              barSize={ANCHO_BARRA}
              isAnimationActive={false}
            />
            <Scatter dataKey="meta" shape={<MarcaMeta />} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
