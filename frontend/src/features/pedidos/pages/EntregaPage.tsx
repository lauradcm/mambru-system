import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { EntregaItems } from '@/features/pedidos/components/EntregaItems'
import { type PagoElegido, PagoOpcional } from '@/features/pedidos/components/PagoOpcional'
import { usePedido } from '@/features/pedidos/hooks/usePedidos'
import { useRegistrarEntrega, useRegistrarPago } from '@/features/pedidos/hooks/useVentas'
import { armarEntrega } from '@/features/pedidos/lib/entregar'
import type { PedidoDetalle } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatSoles } from '@/shared/lib/format'
import { Button, Card, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-26/27: entrega total o parcial, con pago opcional y comprobante (BR-025, BR-026). */
export function EntregaPage() {
  const { id = '' } = useParams()
  const pedido = usePedido(id)
  // Al confirmar, el pedido se refresca ya ENTREGADO: la pantalla no debe cambiar a "no está
  // listo" en medio de la operación (desmontaría el formulario antes de registrar el pago).
  const estabaLista = useRef(false)
  if (pedido.isPending) return <Skeleton className="h-96 w-full" />
  if (pedido.isError)
    return (
      <p role="alert" className="text-danger-text">
        {pedido.error.message}
      </p>
    )
  const p = pedido.data
  const lista = p?.estado === 'CONFIRMADO' && p.comanda?.estado === 'LISTA'
  if (lista) estabaLista.current = true
  if (!p || (!lista && !estabaLista.current)) {
    return (
      <p role="alert" className="text-base text-danger-text">
        Este pedido no está listo para entregar.
      </p>
    )
  }
  return <Entrega pedido={p} />
}

function Entrega({ pedido }: { pedido: PedidoDetalle }) {
  const navigate = useNavigate()
  const entregar = useRegistrarEntrega(pedido.id)
  const pagar = useRegistrarPago(pedido.id)
  const [cantidades, setCantidades] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      pedido.items.map((i) => [i.producto_id, String(i.cantidad - i.cantidad_entregada)]),
    ),
  )
  const [pago, setPago] = useState<PagoElegido>({
    activo: false,
    monto: String(pedido.saldo),
    medio: 'EFECTIVO',
  })
  const entrega = armarEntrega(pedido.items, cantidades)
  const monto = Number(pago.monto.trim().replace(',', '.'))
  const errorPago =
    pago.activo && (!Number.isFinite(monto) || monto <= 0 || monto > pedido.saldo)
      ? `Entre S/ 0.01 y ${formatSoles(pedido.saldo)}.`
      : undefined
  const detalle = `${SECCIONES.pedidos.path}/${pedido.id}`

  const confirmar = async () => {
    try {
      await entregar.mutateAsync(entrega.items)
    } catch {
      return // el hook ya mostró el error
    }
    if (!pago.activo) return navigate(detalle)
    try {
      const r = await pagar.mutateAsync({ monto: Math.round(monto * 100) / 100, medio: pago.medio })
      navigate(`${detalle}/comprobantes/${r.pago.id}`)
    } catch {
      navigate(detalle) // la entrega quedó; el pago se puede registrar desde el pedido
    }
  }

  return (
    <>
      <PageHeader
        title={`Entregar ${pedido.codigo}`}
        subtitle={`${pedido.cliente?.nombre ?? ''} · total ${formatSoles(pedido.total)} · saldo ${formatSoles(pedido.saldo)}`}
      />
      <Card className="mx-auto flex w-full max-w-xl flex-col gap-6">
        <EntregaItems
          items={pedido.items}
          cantidades={cantidades}
          onCambiar={(pid, v) => setCantidades((c) => ({ ...c, [pid]: v }))}
        />
        {!entrega.total && entrega.valido && (
          <p
            role="status"
            className="rounded-control bg-warning-soft px-4 py-3 text-base text-warning-text"
          >
            Entrega parcial: el pedido seguirá pendiente hasta entregar el resto.
          </p>
        )}
        <PagoOpcional saldo={pedido.saldo} pago={pago} error={errorPago} onCambiar={setPago} />
        <Button
          size="lg"
          fullWidth
          loading={entregar.isPending || pagar.isPending}
          disabled={!entrega.valido || Boolean(errorPago)}
          onClick={confirmar}
        >
          Confirmar entrega
        </Button>
      </Card>
    </>
  )
}
