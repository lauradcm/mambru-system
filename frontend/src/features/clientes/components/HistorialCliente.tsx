import { useHistorialCliente } from '@/features/clientes/hooks/useClientes'
import { formatFecha, formatSoles } from '@/shared/lib/format'
import { Skeleton } from '@/shared/ui'

/** CUS-21: compras del cliente (con montos solo para el Administrador). */
export function HistorialCliente({ clienteId, esAdmin }: { clienteId: string; esAdmin: boolean }) {
  const historial = useHistorialCliente(clienteId, esAdmin)
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-semibold">Historial de compras</h3>
      {historial.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : historial.isError ? (
        <p role="alert" className="text-danger-text">
          {historial.error.message}
        </p>
      ) : historial.data.length === 0 ? (
        <p className="text-muted">Aún no tiene compras entregadas.</p>
      ) : (
        <ul className="flex flex-col">
          {historial.data.map((c) => (
            <li
              key={c.id}
              className="flex justify-between gap-3 border-b border-border py-2 last:border-b-0"
            >
              <span>
                <span className="block font-medium">{c.codigo}</span>
                <span className="text-[13px] text-muted">{formatFecha(c.fecha)}</span>
              </span>
              {c.total !== null && (
                <span className="font-semibold tabular-nums">{formatSoles(c.total)}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
