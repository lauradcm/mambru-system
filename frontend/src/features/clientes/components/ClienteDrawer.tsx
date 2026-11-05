import { ClienteForm } from '@/features/clientes/components/ClienteForm'
import { HistorialCliente } from '@/features/clientes/components/HistorialCliente'
import { useGuardarCliente } from '@/features/clientes/hooks/useClientes'
import type { Cliente } from '@/features/clientes/types/clientes.types'
import { Drawer } from '@/shared/ui'

interface ClienteDrawerProps {
  /** `null` cerrado; `'nuevo'` para registrar. */
  cliente: Cliente | 'nuevo' | null
  esAdmin: boolean
  onCerrar: () => void
}

/** CUS-20/21: datos del cliente y su historial de compras. */
export function ClienteDrawer({ cliente, esAdmin, onCerrar }: ClienteDrawerProps) {
  const guardar = useGuardarCliente()
  const actual = cliente !== null && cliente !== 'nuevo' ? cliente : undefined
  return (
    <Drawer
      abierto={cliente !== null}
      onCerrar={onCerrar}
      titulo={actual ? actual.nombre : 'Nuevo cliente'}
    >
      <div className="flex flex-col gap-8">
        <ClienteForm
          cliente={actual}
          esAdmin={esAdmin}
          guardando={guardar.isPending}
          onGuardar={(datos) => guardar.mutate({ datos, id: actual?.id }, { onSuccess: onCerrar })}
          onCancelar={onCerrar}
        />
        {actual && <HistorialCliente clienteId={actual.id} esAdmin={esAdmin} />}
      </div>
    </Drawer>
  )
}
