import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { RecetaItem } from '@/features/inventario/types/inventario.types'
import { formatCantidad } from '@/shared/lib/format'
import { Button, Input } from '@/shared/ui'

interface RecetaFilaProps {
  item: RecetaItem
  editable: boolean
  guardando: boolean
  onGuardar: (cantidad: number) => void
  onQuitar: () => void
}

export function RecetaFila({ item, editable, guardando, onGuardar, onQuitar }: RecetaFilaProps) {
  const [valor, setValor] = useState(String(item.cantidad_por_unidad))
  const [confirmando, setConfirmando] = useState(false)
  const numero = Number(valor.replace(',', '.'))
  const valido = Number.isFinite(numero) && numero > 0
  const cambiado = valido && numero !== item.cantidad_por_unidad
  const idInput = `receta-${item.material_id}`

  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-b-0">
      <div className="min-w-40 flex-1">
        <p className="font-medium">{item.material.nombre}</p>
        <p className="text-[13px] text-muted">{item.material.codigo}</p>
      </div>
      {editable ? (
        <div className="flex items-center gap-2">
          <label htmlFor={idInput} className="sr-only">
            Cantidad de {item.material.nombre} por unidad
          </label>
          <Input
            id={idInput}
            inputMode="decimal"
            value={valor}
            invalid={!valido}
            onChange={(e) => setValor(e.target.value)}
            className="w-28 text-right tabular-nums"
          />
          <span className="w-16 text-[13px] text-muted">{item.material.unidad}/unid.</span>
          {cambiado && (
            <Button variant="secondary" loading={guardando} onClick={() => onGuardar(numero)}>
              Guardar
            </Button>
          )}
          {confirmando ? (
            <>
              <Button variant="danger" onClick={onQuitar}>
                Sí, quitar
              </Button>
              <Button variant="ghost" onClick={() => setConfirmando(false)}>
                No
              </Button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmando(true)}
              aria-label={`Quitar ${item.material.nombre} de la receta`}
              className="grid size-11 place-items-center rounded-pill text-danger-text hover:bg-danger-soft"
            >
              <Trash2 size={18} aria-hidden />
            </button>
          )}
        </div>
      ) : (
        <p className="tabular-nums">
          {formatCantidad(item.cantidad_por_unidad)}{' '}
          <span className="text-[13px] text-muted">{item.material.unidad}/unid.</span>
        </p>
      )}
    </li>
  )
}
