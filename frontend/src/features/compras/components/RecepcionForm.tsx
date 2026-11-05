import { AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { CantidadRecibida } from '@/features/compras/components/CantidadRecibida'
import { useRegistrarRecepcion } from '@/features/compras/hooks/useRecepcion'
import { analizarRecepcion } from '@/features/compras/lib/recepcion'
import type { CompraPendiente } from '@/features/compras/types/compras.types'
import { formatCantidad } from '@/shared/lib/format'
import { Button } from '@/shared/ui'

interface RecepcionFormProps {
  compra: CompraPendiente
  onTerminar: () => void
}

/** CUS-08: cantidades recibidas por material; avisa si queda Parcial y confirma excesos. */
export function RecepcionForm({ compra, onTerminar }: RecepcionFormProps) {
  const registrar = useRegistrarRecepcion()
  const [cantidades, setCantidades] = useState<Record<string, string>>({})
  const [confirmando, setConfirmando] = useState(false)
  const { lineas, invalidos, excesos, quedaParcial } = analizarRecepcion(compra, cantidades)
  const puedeEnviar = lineas.length > 0 && invalidos.length === 0

  const cambiar = (materialId: string, valor: string) => {
    setConfirmando(false)
    setCantidades((c) => ({ ...c, [materialId]: valor }))
  }
  const enviar = (confirmarExceso: boolean) =>
    registrar.mutate(
      { compraId: compra.id, codigo: compra.codigo, items: lineas, confirmarExceso },
      { onSuccess: onTerminar },
    )

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!puedeEnviar) return
        if (excesos.length > 0) setConfirmando(true)
        else enviar(false)
      }}
    >
      <ul className="flex flex-col gap-3">
        {compra.items.map((item) => (
          <CantidadRecibida
            key={item.material_id}
            item={item}
            valor={cantidades[item.material_id] ?? ''}
            invalido={invalidos.includes(item.material_id)}
            onCambiar={(v) => cambiar(item.material_id, v)}
          />
        ))}
      </ul>
      {lineas.length > 0 && quedaParcial && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-control bg-warning-soft px-4 py-3 text-base text-warning-text"
        >
          <AlertTriangle size={20} aria-hidden /> La compra quedará como Parcial
        </p>
      )}
      {confirmando ? (
        <div
          role="alertdialog"
          aria-labelledby="exceso-titulo"
          className="flex flex-col gap-3 rounded-control border border-warning bg-warning-soft p-4 text-base"
        >
          <p id="exceso-titulo" className="font-semibold">
            Recibiste más de lo que faltaba
          </p>
          <ul className="list-disc pl-5">
            {excesos.map((e) => (
              <li key={e.material_id}>
                {e.nombre}: {formatCantidad(e.cantidad)} {e.unidad} (faltaban{' '}
                {formatCantidad(e.pendiente)})
              </li>
            ))}
          </ul>
          <p>Se guardará como observación de la recepción.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" loading={registrar.isPending} onClick={() => enviar(true)}>
              Sí, registrar
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setConfirmando(false)}>
              Revisar cantidades
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="lg" loading={registrar.isPending} disabled={!puedeEnviar}>
            Registrar recepción
          </Button>
          <Button size="lg" variant="ghost" onClick={onTerminar}>
            Volver
          </Button>
        </div>
      )}
    </form>
  )
}
