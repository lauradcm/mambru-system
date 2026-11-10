import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatValor } from '@/features/reportes/lib/valores'
import type { FormatoValor, Reporte } from '@/features/reportes/types/reportes.types'
import { formatFecha } from '@/shared/lib/format'

type Punto = Reporte['series'][number]

interface Props {
  reporte: Reporte
}

function rango(p: { desde: string; hasta: string }) {
  return `${formatFecha(p.desde)} – ${formatFecha(p.hasta)}`
}

function Detalle({
  active,
  payload,
  formato,
}: {
  active?: boolean
  payload?: { payload: Punto }[]
  formato: FormatoValor
}) {
  const p = payload?.[0]?.payload
  if (!active || !p) return null
  return (
    <div className="rounded-control bg-surface px-3 py-2 text-[13px] shadow-pop">
      <p className="mb-1 font-medium">{p.etiqueta}</p>
      <p className="tabular-nums">Periodo: {formatValor(p.actual, formato)}</p>
      <p className="tabular-nums text-muted">Comparación: {formatValor(p.anterior, formato)}</p>
    </div>
  )
}

/** Barras del periodo (`primary`) junto a las del periodo de comparación (`primary-soft`). */
export function ComparativoChart({ reporte }: Props) {
  const formato = reporte.resumen.formato
  const pocas = reporte.series.length <= 16
  return (
    <figure className="flex flex-col gap-3">
      <ul aria-label="Leyenda" className="flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-pill bg-primary" />
          Periodo · {rango(reporte.periodo)}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-pill bg-primary-soft" />
          Comparación · {rango(reporte.comparado_con)}
        </li>
      </ul>
      <div
        className="h-72"
        role="img"
        aria-label={`Gráfico comparativo de ${reporte.resumen.titulo.toLowerCase()}; el detalle está en la tabla.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={reporte.series}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            barGap={2}
          >
            <CartesianGrid vertical={false} stroke="var(--color-border)" />
            <XAxis
              dataKey="etiqueta"
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              interval={pocas ? 0 : 'preserveStartEnd'}
              minTickGap={8}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={64}
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              tickFormatter={(v: number) =>
                formato === 'soles' ? `S/ ${v.toLocaleString('es-PE')}` : v.toLocaleString('es-PE')
              }
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<Detalle formato={formato} />} cursor={{ fill: 'var(--color-bg)' }} />
            <Bar
              dataKey="anterior"
              fill="var(--color-primary-soft)"
              radius={[8, 8, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
            <Bar
              dataKey="actual"
              fill="var(--color-primary)"
              radius={[8, 8, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
