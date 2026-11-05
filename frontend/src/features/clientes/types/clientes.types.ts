import type { Enums, Tables } from '@/shared/types/database'

export type Cliente = Tables<'clientes'>
export type TipoCliente = Enums<'tipo_cliente'>

/** Compra del cliente: con total solo para el Administrador (las ventas son suyas, BR-004). */
export interface CompraCliente {
  id: string
  codigo: string
  fecha: string
  total: number | null
}
