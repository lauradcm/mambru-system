import { useEffect, useState } from 'react'
import { useRegistrarDevolucion } from '@/features/pedidos/hooks/useVentas'
import type { DestinoDevolucion, PedidoDetalle } from '@/features/pedidos/types/pedidos.types'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Field, Input, Modal, Select } from '@/shared/ui'

interface DevolucionModalProps {
  pedido: PedidoDetalle
  abierto: boolean
  onCerrar: () => void
}

/** CUS-29, BR-028: reingreso al stock o merma; el servidor valida lo ya devuelto. */
export function DevolucionModal({ pedido, abierto, onCerrar }: DevolucionModalProps) {
  const devolver = useRegistrarDevolucion(pedido.id)
  const [motivo, setMotivo] = useState('')
  const [lineas, setLineas] = useState<
    Record<string, { cantidad: string; destino: DestinoDevolucion }>
  >({})
  useEffect(() => {
    if (abierto) {
      setMotivo('')
      setLineas({})
    }
  }, [abierto])

  const items = Object.entries(lineas)
    .map(([producto_id, l]) => ({
      producto_id,
      cantidad: Number(l.cantidad.replace(',', '.')),
      destino: l.destino,
    }))
    .filter((l) => Number.isFinite(l.cantidad) && l.cantidad > 0)
  const fijar = (id: string, cambio: Partial<{ cantidad: string; destino: DestinoDevolucion }>) =>
    setLineas((l) => ({ ...l, [id]: { cantidad: '', destino: 'REINGRESO', ...l[id], ...cambio } }))

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo={`Devolución de ${pedido.codigo}`}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (motivo.trim() && items.length)
            devolver.mutate({ motivo: motivo.trim(), items }, { onSuccess: onCerrar })
        }}
      >
        {pedido.items.map((i) => (
          <fieldset
            key={i.producto_id}
            className="grid grid-cols-2 gap-3 rounded-control border border-border p-3"
          >
            <legend className="px-1 font-medium">
              {i.producto.nombre} · entregado {formatCantidad(i.cantidad_entregada)}
            </legend>
            <Field label="Cantidad" htmlFor={`dev-${i.producto_id}`}>
              <Input
                id={`dev-${i.producto_id}`}
                inputMode="decimal"
                value={lineas[i.producto_id]?.cantidad ?? ''}
                onChange={(e) => fijar(i.producto_id, { cantidad: e.target.value })}
              />
            </Field>
            <Field label="Destino" htmlFor={`dest-${i.producto_id}`}>
              <Select
                id={`dest-${i.producto_id}`}
                value={lineas[i.producto_id]?.destino ?? 'REINGRESO'}
                onChange={(e) =>
                  fijar(i.producto_id, { destino: e.target.value as DestinoDevolucion })
                }
              >
                <option value="REINGRESO">Vuelve al stock</option>
                <option value="MERMA">Merma</option>
              </Select>
            </Field>
          </fieldset>
        ))}
        <Field label="Motivo (obligatorio)" htmlFor="dev-motivo">
          <Input id="dev-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </Field>
        <Button
          type="submit"
          size="lg"
          loading={devolver.isPending}
          disabled={!motivo.trim() || items.length === 0}
        >
          Registrar devolución
        </Button>
      </form>
    </Modal>
  )
}
