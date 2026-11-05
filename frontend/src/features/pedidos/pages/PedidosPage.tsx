import { Plus } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { PedidosTable } from '@/features/pedidos/components/PedidosTable'
import { usePedidos } from '@/features/pedidos/hooks/usePedidos'
import { ESTADO_PEDIDO } from '@/features/pedidos/lib/etiquetas'
import type { EstadoPedido } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { Button, Card, PageHeader, Tabs } from '@/shared/ui'

const ESTADOS = Object.keys(ESTADO_PEDIDO) as EstadoPedido[]

/** CUS-23: pedidos por estado, con contador en cada pestaña. */
export function PedidosPage() {
  const navigate = useNavigate()
  const pedidos = usePedidos()
  const [params, setParams] = useSearchParams()
  const pedida = params.get('estado') as EstadoPedido | null
  const estado: EstadoPedido = pedida && pedida in ESTADO_PEDIDO ? pedida : 'CONFIRMADO'
  const contar = (e: EstadoPedido) => pedidos.data?.filter((p) => p.estado === e).length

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
          tabs={ESTADOS.map((e) => ({
            id: e,
            label: ESTADO_PEDIDO[e].plural,
            contador: contar(e),
          }))}
        />
      </div>
      <Card className="p-2 md:p-4">
        <PedidosTable
          pedidos={pedidos.data?.filter((p) => p.estado === estado)}
          cargando={pedidos.isPending}
          error={pedidos.error?.message ?? null}
          onReintentar={() => pedidos.refetch()}
          vacio={`No hay pedidos ${ESTADO_PEDIDO[estado].plural.toLowerCase()}`}
        />
      </Card>
    </>
  )
}
