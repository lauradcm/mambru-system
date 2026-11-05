import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { AccionesPedido } from '@/features/pedidos/components/AccionesPedido'
import { EstadoPedidoBadge, OrigenBadge } from '@/features/pedidos/components/EstadoPedidoBadge'
import { HistorialComanda } from '@/features/pedidos/components/HistorialComanda'
import { MensajeWhatsapp } from '@/features/pedidos/components/MensajeWhatsapp'
import { PagosLista } from '@/features/pedidos/components/PagosLista'
import { PedidoItemsTabla } from '@/features/pedidos/components/PedidoItemsTabla'
import { usePedido } from '@/features/pedidos/hooks/usePedidos'
import { textoEntrega } from '@/features/pedidos/lib/entrega'
import { SECCIONES } from '@/shared/config/navigation'
import { formatSoles } from '@/shared/lib/format'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-23 a CUS-29: ítems, pagos, historial de la comanda y acciones según el estado. */
export function PedidoDetallePage() {
  const { id = '' } = useParams()
  const pedido = usePedido(id)
  const navigate = useNavigate()
  const volver = (
    <Link
      to={SECCIONES.pedidos.path}
      className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold hover:bg-surface"
    >
      <ArrowLeft size={18} aria-hidden /> Pedidos
    </Link>
  )
  if (pedido.isPending) return <Skeleton className="h-96 w-full" />
  if (pedido.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12">
        <p className="text-danger-text">{pedido.error.message}</p>
        <Button variant="secondary" onClick={() => pedido.refetch()}>
          Reintentar
        </Button>
      </div>
    )
  }
  if (!pedido.data) return <EmptyState title="El pedido no existe" action={volver} />
  const p = pedido.data

  return (
    <>
      <PageHeader
        title={`Pedido ${p.codigo}`}
        subtitle={`${p.cliente?.nombre ?? 'Sin cliente'} · entrega ${textoEntrega(p.tipo_entrega, p.fecha_entrega).toLowerCase()}`}
        actions={volver}
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="flex flex-col gap-4 p-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex gap-2">
              <EstadoPedidoBadge estado={p.estado} />
              <OrigenBadge origen={p.origen} />
            </span>
            <span className="text-right tabular-nums">
              <span className="block text-lg font-semibold">Total {formatSoles(p.total)}</span>
              <span className="text-[13px] text-muted">Saldo {formatSoles(p.saldo)}</span>
            </span>
          </div>
          {p.motivo_cancelacion && (
            <p className="rounded-control bg-danger-soft px-3 py-2 text-danger-text">
              Cancelado: {p.motivo_cancelacion}
            </p>
          )}
          <PedidoItemsTabla items={p.items} />
          <AccionesPedido pedido={p} />
        </Card>
        <div className="flex flex-col gap-4 lg:col-span-4">
          {p.texto_original && (
            <MensajeWhatsapp
              texto={p.texto_original}
              telefono={p.mensajes[0]?.telefono ?? null}
              sinCliente={!p.cliente && p.estado === 'BORRADOR'}
              onRegistrar={() => navigate(`${SECCIONES.pedidos.path}/${p.id}/editar`)}
            />
          )}
          <Card title="Comanda">
            <HistorialComanda comanda={p.comanda} />
          </Card>
          <Card title="Pagos">
            <PagosLista pedidoId={p.id} pagos={p.pagos} />
          </Card>
        </div>
      </div>
    </>
  )
}
