import { Plus } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { PedidosTable } from '@/features/pedidos/components/PedidosTable'
import { usePedidos, usePedidosRealtime } from '@/features/pedidos/hooks/usePedidos'
import { enPestana, etiquetaPestana, PESTANAS, type Pestana } from '@/features/pedidos/lib/bandeja'
import { SECCIONES } from '@/shared/config/navigation'
import { Button, Card, PageHeader, Tabs } from '@/shared/ui'

/** CUS-22 y CUS-23: bandeja de WhatsApp y pedidos por estado, con contadores en vivo. */
export function PedidosPage() {
  const navigate = useNavigate()
  const pedidos = usePedidos()
  usePedidosRealtime()
  const [params, setParams] = useSearchParams()
  const pedida = params.get('estado') as Pestana | null
  const estado: Pestana = pedida && PESTANAS.includes(pedida) ? pedida : 'CONFIRMADO'
  const contar = (t: Pestana) => pedidos.data?.filter((p) => enPestana(p, t)).length

  return (
    <>
      <PageHeader
        title="Pedidos"
        subtitle="Borradores, confirmados, entregados y cancelados"
        actions={
          <Button size="lg" onClick={() => navigate(`${SECCIONES.pedidos.path}/nuevo`)}>
            <Plus size={18} aria-hidden /> Nuevo pedido
          </Button>
        }
      />
      <div className="mb-4">
        <Tabs
          etiqueta="Estado del pedido"
          size="lg"
          activa={estado}
          onCambiar={(e) => setParams({ estado: e }, { replace: true })}
          tabs={PESTANAS.map((t) => ({ id: t, label: etiquetaPestana(t), contador: contar(t) }))}
        />
      </div>
      <Card className="p-2 md:p-4">
        <PedidosTable
          pedidos={pedidos.data?.filter((p) => enPestana(p, estado))}
          cargando={pedidos.isPending}
          error={pedidos.error?.message ?? null}
          onReintentar={() => pedidos.refetch()}
          vacio={
            estado === 'WHATSAPP'
              ? 'No hay mensajes de WhatsApp por revisar'
              : `No hay pedidos ${etiquetaPestana(estado).toLowerCase()}`
          }
        />
      </Card>
    </>
  )
}
