import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DevolucionModal } from '@/features/pedidos/components/DevolucionModal'
import { PagoForm } from '@/features/pedidos/components/PagoForm'
import { useCancelarPedido } from '@/features/pedidos/hooks/usePedidos'
import type { PedidoDetalle } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { Button, Field, Input, Modal } from '@/shared/ui'

/** Solo se muestran las acciones que el estado permite (BR-024 a BR-028). */
export function AccionesPedido({ pedido }: { pedido: PedidoDetalle }) {
  const navigate = useNavigate()
  const cancelar = useCancelarPedido()
  const [modal, setModal] = useState<'cancelar' | 'pago' | 'devolucion' | null>(null)
  const [motivo, setMotivo] = useState('')
  const base = `${SECCIONES.pedidos.path}/${pedido.id}`
  const { estado } = pedido
  const cobrable = (estado === 'CONFIRMADO' || estado === 'ENTREGADO') && pedido.saldo > 0
  const cerrar = () => setModal(null)

  return (
    <div className="flex flex-wrap gap-2">
      {estado === 'BORRADOR' && (
        <Button size="lg" onClick={() => navigate(`${base}/editar`)}>
          Editar o confirmar
        </Button>
      )}
      {estado === 'CONFIRMADO' && pedido.comanda?.estado === 'LISTA' && (
        <Button size="lg" onClick={() => navigate(`${base}/entrega`)}>
          Registrar entrega
        </Button>
      )}
      {cobrable && (
        <Button size="lg" variant="secondary" onClick={() => setModal('pago')}>
          Registrar pago
        </Button>
      )}
      {estado === 'ENTREGADO' && (
        <Button size="lg" variant="secondary" onClick={() => setModal('devolucion')}>
          Registrar devolución
        </Button>
      )}
      {(estado === 'BORRADOR' || estado === 'CONFIRMADO') && (
        <Button size="lg" variant="danger" onClick={() => setModal('cancelar')}>
          Cancelar pedido
        </Button>
      )}

      <Modal
        abierto={modal === 'cancelar'}
        onCerrar={cerrar}
        titulo={`Cancelar ${pedido.codigo}`}
        descripcion="Se libera lo reservado. No se puede deshacer."
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (motivo.trim())
              cancelar.mutate({ id: pedido.id, motivo: motivo.trim() }, { onSuccess: cerrar })
          }}
        >
          <Field label="Motivo (obligatorio)" htmlFor="cancelar-motivo">
            <Input
              id="cancelar-motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </Field>
          <Button
            type="submit"
            size="lg"
            variant="danger"
            loading={cancelar.isPending}
            disabled={!motivo.trim()}
          >
            Cancelar pedido
          </Button>
        </form>
      </Modal>
      <Modal abierto={modal === 'pago'} onCerrar={cerrar} titulo={`Pago de ${pedido.codigo}`}>
        <PagoForm
          pedidoId={pedido.id}
          saldo={pedido.saldo}
          onRegistrado={(r) => navigate(`${base}/comprobantes/${r.pago.id}`)}
        />
      </Modal>
      <DevolucionModal pedido={pedido} abierto={modal === 'devolucion'} onCerrar={cerrar} />
    </div>
  )
}
