import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  guardarCliente,
  historialCliente,
  listarClientes,
} from '@/features/clientes/services/clientes.service'
import type { ClienteForm } from '@/features/clientes/types/clientes.schemas'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useClientes() {
  return useQuery({ queryKey: qk.clientes.lista(), queryFn: listarClientes })
}

export function useGuardarCliente() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, id }: { datos: ClienteForm; id?: string }) => guardarCliente(datos, id),
    onSuccess: (cliente, { id }) => {
      toast.exito(id ? `Se actualizó ${cliente.nombre}.` : `Se registró ${cliente.nombre}.`)
      return queryClient.invalidateQueries({ queryKey: qk.clientes.all })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useHistorialCliente(clienteId: string | null, esAdmin: boolean) {
  return useQuery({
    queryKey: qk.clientes.historial(clienteId ?? '', esAdmin),
    queryFn: () => historialCliente(clienteId ?? '', esAdmin),
    enabled: Boolean(clienteId),
  })
}
