import type { PuntoGrafico } from '@/features/reportes/lib/demanda'
import { formatCantidad } from '@/shared/lib/format'

/** Los valores del gráfico de demanda, para quien no puede leer el gráfico. */
export function DemandaTabla({ datos }: { datos: PuntoGrafico[] }) {
  return (
    <details className="mt-4 text-[15px]">
      <summary className="cursor-pointer text-[13px] font-medium">Ver los valores por mes</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left" aria-label="Ventas y demanda estimada por mes">
          <thead>
            <tr className="border-b border-border text-[13px] text-muted">
              <th scope="col" className="h-10 px-3 font-medium">
                Mes
              </th>
              <th scope="col" className="px-3 text-right font-medium">
                Vendido
              </th>
              <th scope="col" className="px-3 text-right font-medium">
                Estimado
              </th>
            </tr>
          </thead>
          <tbody>
            {datos.map((p) => (
              <tr key={p.mes} className="h-10 border-b border-border last:border-b-0">
                <td className="px-3 capitalize">{p.etiqueta}</td>
                <td className="px-3 text-right tabular-nums">
                  {p.real === null ? '—' : formatCantidad(p.real)}
                </td>
                <td className="px-3 text-right tabular-nums">
                  {p.estimado === null ? '—' : formatCantidad(p.estimado)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
