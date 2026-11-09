import { UserPlus, X } from 'lucide-react'
import { useId, useState } from 'react'
import {
  type Cliente,
  ClienteModal,
  formatTelefono,
  TipoClienteBadge,
  useClientes,
} from '@/features/clientes'
import { coincide } from '@/shared/lib/buscar'
import { Button, Input } from '@/shared/ui'

interface ClienteBuscadorProps {
  clienteId: string
  onCambiar: (id: string) => void
  /** Celular para precargar al registrar un cliente nuevo (borrador de WhatsApp). */
  telefonoSugerido?: string
}

/** Buscador de cliente por nombre o celular, con "Registrar cliente nuevo". */
export function ClienteBuscador({ clienteId, onCambiar, telefonoSugerido }: ClienteBuscadorProps) {
  const clientes = useClientes()
  const id = useId()
  const [busqueda, setBusqueda] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const elegido = clientes.data?.find((c) => c.id === clienteId)
  const resultados = busqueda.trim()
    ? (clientes.data ?? [])
        .filter((c) => c.activo && coincide(busqueda, c.nombre, c.telefono))
        .slice(0, 6)
    : []
  const elegir = (c: Cliente) => {
    onCambiar(c.id)
    setBusqueda('')
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium">
        Cliente
      </label>
      {elegido ? (
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-control border border-border px-4 py-2">
          <span>
            <span className="block font-medium">{elegido.nombre}</span>
            <span className="text-[13px] text-muted tabular-nums">
              {formatTelefono(elegido.telefono)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <TipoClienteBadge tipo={elegido.tipo} />
            <button
              type="button"
              onClick={() => onCambiar('')}
              aria-label="Quitar cliente"
              className="grid size-11 place-items-center rounded-pill hover:bg-bg"
            >
              <X size={18} aria-hidden />
            </button>
          </span>
        </div>
      ) : (
        <>
          <Input
            id={id}
            type="search"
            placeholder="Buscar por nombre o celular"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {resultados.length > 0 && (
            <ul aria-label="Clientes encontrados" className="rounded-control border border-border">
              {resultados.map((c) => (
                <li key={c.id} className="border-b border-border last:border-b-0">
                  <button
                    type="button"
                    onClick={() => elegir(c)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left hover:bg-bg"
                  >
                    <span>{c.nombre}</span>
                    <span className="text-[13px] text-muted tabular-nums">
                      {formatTelefono(c.telefono)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {busqueda.trim() && resultados.length === 0 && (
            <p className="text-[13px] text-muted">Ningún cliente coincide.</p>
          )}
          <Button variant="ghost" onClick={() => setNuevo(true)}>
            <UserPlus size={16} aria-hidden /> Registrar cliente nuevo
          </Button>
        </>
      )}
      <ClienteModal
        abierto={nuevo}
        telefono={telefonoSugerido}
        onCerrar={() => setNuevo(false)}
        onCreado={(c) => onCambiar(c.id)}
      />
    </div>
  )
}
