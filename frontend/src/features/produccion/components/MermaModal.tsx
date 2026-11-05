import { useEffect, useState } from 'react'
import { useRegistrarMerma } from '@/features/produccion/hooks/useOperacionesLote'
import type { LoteDetalle } from '@/features/produccion/types/produccion.types'
import { Button, Field, Input, Modal, Select } from '@/shared/ui'

interface MermaModalProps {
  lote: LoteDetalle
  abierto: boolean
  onCerrar: () => void
}

/** CUS-17, BR-017: merma del producto o de un material del lote; la causa es obligatoria. */
export function MermaModal({ lote, abierto, onCerrar }: MermaModalProps) {
  const registrar = useRegistrarMerma()
  const opciones = [
    {
      valor: `PRODUCTO:${lote.producto.id}`,
      etiqueta: `${lote.producto.nombre} (producto)`,
      unidad: 'unid.',
    },
    ...lote.consumos.map((c) => ({
      valor: `MATERIAL:${c.material_id}`,
      etiqueta: c.material.nombre,
      unidad: c.material.unidad,
    })),
  ]
  const [item, setItem] = useState(opciones[0]?.valor ?? '')
  const [cantidad, setCantidad] = useState('')
  const [causa, setCausa] = useState('')
  const [intento, setIntento] = useState(false)

  useEffect(() => {
    if (abierto) {
      setCantidad('')
      setCausa('')
      setIntento(false)
    }
  }, [abierto])

  const n = Number(cantidad.trim().replace(',', '.'))
  const cantidadValida = cantidad.trim() !== '' && Number.isFinite(n) && n > 0
  const unidad = opciones.find((o) => o.valor === item)?.unidad
  const [tipo, id] = item.split(':') as ['PRODUCTO' | 'MATERIAL', string]

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Registrar merma"
      descripcion={`Lote ${lote.numero}. Se descuenta del stock.`}
    >
      <form
        noValidate
        className="flex flex-col gap-4 text-base"
        onSubmit={(e) => {
          e.preventDefault()
          setIntento(true)
          if (!cantidadValida || causa.trim() === '') return
          registrar.mutate(
            { lote_id: lote.id, tipo_item: tipo, item_id: id, cantidad: n, causa: causa.trim() },
            { onSuccess: onCerrar },
          )
        }}
      >
        <Field label="Qué se perdió" htmlFor="merma-item">
          <Select id="merma-item" value={item} onChange={(e) => setItem(e.target.value)}>
            {opciones.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label={`Cantidad (${unidad})`}
          htmlFor="merma-cantidad"
          error={intento && !cantidadValida ? 'Debe ser mayor que cero.' : undefined}
        >
          <Input
            id="merma-cantidad"
            inputMode="decimal"
            value={cantidad}
            invalid={intento && !cantidadValida}
            onChange={(e) => setCantidad(e.target.value)}
          />
        </Field>
        <Field
          label="Causa"
          htmlFor="merma-causa"
          error={intento && causa.trim() === '' ? 'La causa es obligatoria.' : undefined}
        >
          <Input
            id="merma-causa"
            value={causa}
            invalid={intento && causa.trim() === ''}
            onChange={(e) => setCausa(e.target.value)}
          />
        </Field>
        <div className="flex gap-2">
          <Button type="submit" size="lg" loading={registrar.isPending}>
            Registrar merma
          </Button>
          <Button size="lg" variant="ghost" onClick={onCerrar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
