import logo from '@/assets/logo-mambru.png'
import { formatTelefono } from '@/features/clientes'
import { MEDIO_PAGO } from '@/features/pedidos/lib/etiquetas'
import type { Comprobante } from '@/features/pedidos/types/pedidos.types'
import { formatCantidad, formatFechaHora, formatSoles } from '@/shared/lib/format'

/** RN-07 / BR-026: comprobante interno correlativo, imprimible. */
export function ComprobanteDocumento({ c }: { c: Comprobante }) {
  return (
    <article className="mx-auto flex w-full max-w-xl flex-col gap-5 rounded-card bg-surface p-6 shadow-card print:max-w-none print:shadow-none">
      <header className="flex items-start justify-between gap-4">
        <img src={logo} alt="Mambrú" className="w-28" />
        <div className="text-right">
          <p className="text-[13px] text-muted">Comprobante interno</p>
          <p className="text-xl font-semibold tabular-nums">{c.numero}</p>
          <p className="text-[13px] text-muted">{formatFechaHora(c.fecha)}</p>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-2 text-[15px]">
        <div>
          <dt className="text-[13px] text-muted">Pedido</dt>
          <dd className="font-medium">{c.pedido}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Cliente</dt>
          <dd className="font-medium">{c.cliente}</dd>
        </div>
        {c.telefono && (
          <div>
            <dt className="text-[13px] text-muted">Celular</dt>
            <dd>{formatTelefono(c.telefono)}</dd>
          </div>
        )}
      </dl>
      <table className="w-full text-[15px]">
        <thead>
          <tr className="border-b border-border text-left text-[13px] text-muted">
            <th scope="col" className="py-2 font-medium">
              Producto
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Cant.
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              P. unit.
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Subtotal
            </th>
          </tr>
        </thead>
        <tbody>
          {c.items.map((i) => (
            <tr key={i.producto} className="border-b border-border">
              <td className="py-2">{i.producto}</td>
              <td className="py-2 text-right tabular-nums">{formatCantidad(i.cantidad)}</td>
              <td className="py-2 text-right tabular-nums">{formatSoles(i.precio_unitario)}</td>
              <td className="py-2 text-right tabular-nums">{formatSoles(i.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto flex w-64 flex-col gap-1 text-[15px] tabular-nums">
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd>{formatSoles(c.total)}</dd>
        </div>
        {c.pagos.map((p) => (
          <div key={p.id} className="flex justify-between text-muted">
            <dt>
              {p.comprobante_numero} · {MEDIO_PAGO[p.medio]}
            </dt>
            <dd>−{formatSoles(p.monto)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-1 font-semibold">
          <dt>Saldo</dt>
          <dd>{formatSoles(c.saldo)}</dd>
        </div>
      </dl>
      <p className="rounded-control bg-warning-soft px-4 py-3 text-center text-[13px] font-medium text-warning-text">
        {c.leyenda}
      </p>
    </article>
  )
}
