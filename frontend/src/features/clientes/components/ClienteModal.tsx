import { useSesion } from '@/features/auth'
import { ClienteForm } from '@/features/clientes/components/ClienteForm'
import { useGuardarCliente } from '@/features/clientes/hooks/useClientes'
import type { Cliente } from '@/features/clientes/types/clientes.types'
import { Modal } from '@/shared/ui'

interface ClienteModalProps {
  abierto: boolean
  onCerrar: () => void
  onCreado: (cliente: Cliente) => void
  /** Celular precargado (p. ej., el número de un borrador de WhatsApp). */
  telefono?: string
}

/** "Registrar cliente nuevo" desde otras pantallas (p. ej., el formulario de pedido). */
export function ClienteModal({ abierto, onCerrar, onCreado, telefono }: ClienteModalProps) {
  const { perfil } = useSesion()
  const guardar = useGuardarCliente()
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Registrar cliente nuevo">
      <ClienteForm
        esAdmin={perfil?.rol === 'ADMINISTRADOR'}
        telefonoInicial={telefono}
        guardando={guardar.isPending}
        onGuardar={(datos) =>
          guardar.mutate(
            { datos },
            {
              onSuccess: (cliente) => {
                onCreado(cliente)
                onCerrar()
              },
            },
          )
        }
        onCancelar={onCerrar}
      />
    </Modal>
  )
}
