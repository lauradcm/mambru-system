import { TrendingDown, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { cn } from '@/shared/lib/cn'

interface StatCardProps {
  titulo: string
  valor: string
  /** Variación porcentual frente al periodo anterior. */
  variacion?: number
  periodo?: string
  /** Mini tendencia (~12 puntos); el último es el periodo actual. */
  serie?: number[]
  /** `true` si subir es bueno (ventas); `false` si es malo (stock bajo). */
  subirEsBueno?: boolean
  extra?: ReactNode
}

type Punto = { i: number; v: number }

function PuntoFinal(props: { cx?: number; cy?: number; index?: number; total: number }) {
  if (props.index !== props.total - 1 || props.cx === undefined || props.cy === undefined)
    return null
  return (
    <circle
      cx={props.cx}
      cy={props.cy}
      r={4}
      className="fill-primary stroke-surface"
      strokeWidth={2}
    />
  )
}

/** KPI: valor + variación (signo, ícono y color) + tendencia decorativa. */
export function StatCard({
  titulo,
  valor,
  variacion,
  periodo = 'vs. ayer',
  serie,
  subirEsBueno = true,
  extra,
}: StatCardProps) {
  const sube = (variacion ?? 0) >= 0
  const bueno = sube === subirEsBueno
  const Icono = sube ? TrendingUp : TrendingDown
  const datos: Punto[] = (serie ?? []).map((v, i) => ({ i, v }))

  return (
    <article className="flex h-full flex-col gap-3 rounded-card bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[13px] font-semibold">{titulo}</h3>
        {extra}
      </div>
      <p className="text-[32px] leading-10 font-semibold tabular-nums">{valor}</p>
      <div className="flex items-end justify-between gap-3">
        {variacion !== undefined && (
          <p
            className={cn(
              'flex items-center gap-1 text-[13px] font-medium',
              bueno ? 'text-success-text' : 'text-danger-text',
            )}
          >
            <Icono size={14} aria-hidden />
            {sube ? '+' : '−'}
            {Math.abs(variacion).toLocaleString('es-PE', { maximumFractionDigits: 1 })}%
            <span className="font-normal text-muted">{periodo}</span>
          </p>
        )}
        {datos.length > 1 && (
          <div aria-hidden className="h-10 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datos} margin={{ top: 6, right: 6, bottom: 6, left: 6 }}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--color-muted)"
                  strokeWidth={2}
                  dot={(p) => <PuntoFinal key={p.index} {...p} total={datos.length} />}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </article>
  )
}
