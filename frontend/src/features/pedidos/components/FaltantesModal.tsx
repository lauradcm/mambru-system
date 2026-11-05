import { Factory } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { Confirmacion } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Modal } from '@/shared/ui'

interface FaltantesModalProps {
  confirmacion: Confirmacion | null
  onCerrar: () => void
}

/** BR-022: el pedido quedó confirmado con lo disponible; lo que falta se produce con un lote. */
export function FaltantesModal({ confirmacion, onCerrar }: FaltantesModalProps) {
  const navigate = useNavigate()
  if (!confirmacion) return null
  const pedido = confirmacion.pedido
  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={`${pedido.codigo} requiere producción`}
      descripcion="Se reservó lo disponible; la comanda quedó en Requiere producción."
    >
      <ul className="mb-6 flex flex-col">
        {confirmacion.faltantes.map((f) => {
          const params = new URLSearchParams({
            producto: f.producto_id,
            cantidad: String(f.cantidad),
            pedido: pedido.id,
            codigo: pedido.codigo,
          })
          return (
            <li
              key={f.producto_id}
              className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
            >
              <span>
                <span className="block font-medium">{f.nombre}</span>
                <span className="text-[13px] text-warning-text">
                  Faltan {formatCantidad(f.cantidad)} unid.
                </span>
              </span>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate(`${SECCIONES.produccion.path}/nuevo?${params}`)}
              >
                <Factory size={16} aria-hidden /> Crear lote
              </Button>
            </li>
          )
        })}
      </ul>
      <Button size="lg" variant="ghost" onClick={onCerrar}>
        Ver el pedido
      </Button>
    </Modal>
  )
}
