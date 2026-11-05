import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cambiarEstadoProveedor,
  guardarProveedor,
  listarProveedores,
} from '@/features/compras/services/proveedores.service'
import type { ProveedorForm } from '@/features/compras/types/compras.schemas'
import type { Proveedor } from '@/features/compras/types/compras.types'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useProveedores() {
  return useQuery({ queryKey: qk.compras.proveedores(), queryFn: listarProveedores })
}

export function useGuardarProveedor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, actual }: { datos: ProveedorForm; actual?: Proveedor }) =>
      guardarProveedor(datos, actual),
    onSuccess: (_, { datos, actual }) => {
      toast.exito(actual ? `Se actualizó ${datos.razon_social}.` : `Se creó ${datos.razon_social}.`)
      return queryClient.invalidateQueries({ queryKey: qk.compras.proveedores() })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useCambiarEstadoProveedor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (p: Proveedor) => cambiarEstadoProveedor(p.id, !p.activo),
    onSuccess: (_, p) => {
      toast.exito(p.activo ? `${p.razon_social} quedó inactivo.` : `${p.razon_social} está activo.`)
      return queryClient.invalidateQueries({ queryKey: qk.compras.proveedores() })
    },
    onError: (error) => toast.error(error.message),
  })
}
