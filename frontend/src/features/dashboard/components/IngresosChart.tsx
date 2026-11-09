import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DashboardAdmin } from '@/features/dashboard/types/dashboard.types'
import { formatSoles } from '@/shared/lib/format'

type Mes = DashboardAdmin['ingresos_mensuales'][number]
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const etiqueta = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1] ?? mes

function Detalle({ active, payload }: { active?: boolean; payload?: { payload: Mes }[] }) {
  const m = payload?.[0]?.payload
  if (!active || !m) return null
  return (
    <div className="rounded-control bg-surface px-3 py-2 text-[13px] shadow-pop">
      <p className="font-medium">
        {etiqueta(m.mes)} {m.mes.slice(0, 4)}
      </p>
      <p className="tabular-nums">{formatSoles(m.total)}</p>
    </div>
  )
}

/** Ingresos de los últimos 12 meses como en el Figma: barras `primary-soft` y el mes actual en `primary`. */
export function IngresosChart({ datos }: { datos: Mes[] }) {
  const total = datos.reduce((s, m) => s + m.total, 0)
  return (
    <figure className="flex h-full min-h-72 flex-col gap-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-base font-semibold">Ingresos mensuales</span>
        <span className="text-[13px] text-muted">
          12 meses:{' '}
          <span className="font-semibold text-text tabular-nums">{formatSoles(total)}</span>
        </span>
      </figcaption>
      <div
        className="min-h-64 flex-1"
        role="img"
        aria-label={`Ingresos de los últimos 12 meses; total ${formatSoles(total)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="mes"
              tickFormatter={etiqueta}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              interval={0}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={56}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
            />
            <Tooltip content={<Detalle />} cursor={{ fill: 'var(--color-bg)' }} />
            <Bar dataKey="total" radius={[8, 8, 0, 0]} maxBarSize={32} isAnimationActive={false}>
              {datos.map((m, i) => (
                <Cell
                  key={m.mes}
                  fill={
                    i === datos.length - 1 ? 'var(--color-primary)' : 'var(--color-primary-soft)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
