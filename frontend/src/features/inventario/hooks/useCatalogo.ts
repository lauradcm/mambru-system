import { useQuery } from '@tanstack/react-query'
import {
  listarMateriales,
  listarProductos,
  listarReceta,
  obtenerProducto,
} from '@/features/inventario/services/catalogo.service'
import { qk } from '@/shared/lib/query-keys'

export function useMateriales() {
  return useQuery({ queryKey: qk.inventario.materiales(), queryFn: listarMateriales })
}

export function useProductos() {
  return useQuery({ queryKey: qk.inventario.productos(), queryFn: listarProductos })
}

export function useProducto(id: string) {
  return useQuery({ queryKey: qk.inventario.producto(id), queryFn: () => obtenerProducto(id) })
}

export function useReceta(productoId: string) {
  return useQuery({
    queryKey: qk.inventario.receta(productoId),
    queryFn: () => listarReceta(productoId),
    enabled: Boolean(productoId),
  })
}
