import { type ReactNode, useState } from 'react'
import { ClienteModal } from '@/features/clientes'
import { MensajeWhatsapp } from '@/features/pedidos/components/MensajeWhatsapp'
import type { PedidoDetalle } from '@/features/pedidos/types/pedidos.types'

interface BorradorWhatsappProps {
  pedido: PedidoDetalle | null
  clienteId: string
  onCliente: (id: string) => void
  children: ReactNode
}

/** El formulario a la derecha y, si el borrador vino por WhatsApp, su mensaje a la izquierda. */
export function BorradorWhatsapp({
  pedido,
  clienteId,
  onCliente,
  children,
}: BorradorWhatsappProps) {
  const [registrar, setRegistrar] = useState(false)
  if (!pedido?.texto_original) return children
  const telefono = pedido.mensajes[0]?.telefono ?? null

  return (
    <div className="grid items-start gap-4 lg:grid-cols-12">
      <div className="lg:sticky lg:top-4 lg:col-span-5">
        <MensajeWhatsapp
          texto={pedido.texto_original}
          telefono={telefono}
          sinCliente={!clienteId}
          onRegistrar={() => setRegistrar(true)}
        />
      </div>
      <div className="lg:col-span-7">{children}</div>
      <ClienteModal
        abierto={registrar}
        telefono={telefono ?? undefined}
        onCerrar={() => setRegistrar(false)}
        onCreado={(c) => onCliente(c.id)}
      />
    </div>
  )
}
