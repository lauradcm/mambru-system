import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  guardarMaterial,
  guardarProducto,
  guardarRecetaItem,
  quitarRecetaItem,
} from '@/features/inventario/services/catalogo.service'
import type {
  MaterialForm,
  ProductoForm,
  RecetaItemForm,
} from '@/features/inventario/types/inventario.schemas'
import { toast } from '@/shared/hooks/useToast'
import { qk } from '@/shared/lib/query-keys'

export function useGuardarMaterial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, id }: { datos: MaterialForm; id?: string }) => guardarMaterial(datos, id),
    onSuccess: (material, { id }) => {
      toast.exito(id ? `Se actualizó ${material.nombre}.` : `Se creó ${material.nombre}.`)
      return queryClient.invalidateQueries({ queryKey: qk.inventario.materiales() })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useGuardarProducto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ datos, id }: { datos: ProductoForm; id?: string }) => guardarProducto(datos, id),
    onSuccess: (_, { datos, id }) => {
      toast.exito(id ? `Se actualizó ${datos.nombre}.` : `Se creó ${datos.nombre}.`)
      return queryClient.invalidateQueries({ queryKey: qk.inventario.productos() })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useGuardarRecetaItem(productoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (item: RecetaItemForm) => guardarRecetaItem(productoId, item),
    onSuccess: () => {
      toast.exito('Receta actualizada.')
      return queryClient.invalidateQueries({ queryKey: qk.inventario.receta(productoId) })
    },
    onError: (error) => toast.error(error.message),
  })
}

export function useQuitarRecetaItem(productoId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (materialId: string) => quitarRecetaItem(productoId, materialId),
    onSuccess: () => {
      toast.exito('Material quitado de la receta.')
      return queryClient.invalidateQueries({ queryKey: qk.inventario.receta(productoId) })
    },
    onError: (error) => toast.error(error.message),
  })
}
