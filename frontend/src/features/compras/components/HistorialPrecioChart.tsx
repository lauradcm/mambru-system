import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PuntoHistorial, SerieProveedor } from '@/features/compras/lib/comparar'
import { formatPrecioUnitario } from '@/features/compras/lib/precio'
import { formatFecha } from '@/shared/lib/format'

interface HistorialPrecioChartProps {
  series: SerieProveedor[]
  puntos: PuntoHistorial[]
  unidad: string
}

interface TooltipProps {
  active?: boolean
  label?: string
  payload?: { dataKey: string; value: number; color: string }[]
  series: SerieProveedor[]
}

function Detalle({ active, label, payload, series }: TooltipProps) {
  if (!active || !payload?.length || !label) return null
  return (
    <div className="rounded-control bg-surface px-3 py-2 text-[13px] shadow-pop">
      <p className="mb-1 font-medium">{formatFecha(label)}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span aria-hidden className="size-2 rounded-pill" style={{ background: p.color }} />
          <span className="text-muted">{series.find((s) => s.id === p.dataKey)?.nombre}</span>
          <span className="ml-auto font-medium tabular-nums">{formatPrecioUnitario(p.value)}</span>
        </p>
      ))}
    </div>
  )
}

/** CUS-06: precio unitario en el tiempo, una línea por proveedor (máx. 4, leyenda siempre). */
export function HistorialPrecioChart({ series, puntos, unidad }: HistorialPrecioChartProps) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">Historial de precio</span>
        <span className="text-[13px] text-muted">Soles por {unidad}</span>
      </figcaption>
      <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        {series.map((s) => (
          <li key={s.id} className="flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-4 rounded-pill" style={{ background: s.color }} />
            {s.nombre}
          </li>
        ))}
      </ul>
      <div
        className="h-64"
        role="img"
        aria-label="Gráfico de líneas del precio unitario por proveedor; los valores están en la tabla de la izquierda."
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={puntos} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="fecha"
              tickFormatter={(f: string) => formatFecha(f).slice(0, 5)}
              tick={{ fill: 'var(--color-muted)', fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={72}
              tickFormatter={(v: number) => formatPrecioUnitario(v)}
              tick={{ fill: 'var(--color-muted)', fontSize: 13 }}
              axisLine={false}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip
              content={<Detalle series={series} />}
              cursor={{ stroke: 'var(--color-input-border)' }}
            />
            {series.map((s) => (
              <Line
                key={s.id}
                dataKey={s.id}
                name={s.nombre}
                stroke={s.color}
                strokeWidth={2}
                dot={{ r: 4, fill: s.color, stroke: 'var(--color-surface)', strokeWidth: 2 }}
                activeDot={{ r: 5, stroke: 'var(--color-surface)', strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
