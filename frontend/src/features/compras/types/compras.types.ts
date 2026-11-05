import type { Enums, Tables } from '@/shared/types/database'

export type EstadoCompra = Enums<'estado_compra'>

export type ProveedorFila = Tables<'proveedores'>

export interface Proveedor extends ProveedorFila {
  /** Ids de los materiales que ofrece. */
  materiales: string[]
}

export interface MaterialRef {
  id: string
  codigo: string
  nombre: string
  unidad: string
}

export interface Cotizacion {
  id: string
  fecha: string
  precio_millar: number
  /** BR-006: lo calcula la base (precio_millar / 1000). */
  precio_unitario: number
  evidencia_path: string | null
  proveedor: { id: string; razon_social: string }
  material: MaterialRef
}

export interface CompraResumen {
  id: string
  codigo: string
  fecha: string
  estado: EstadoCompra
  total: number
  proveedor: { id: string; razon_social: string }
}

export interface CompraItem {
  id: string
  cantidad: number
  cantidad_recibida: number
  precio_unitario: number
  material: MaterialRef
}

export interface Recepcion {
  id: string
  creado_en: string
  observacion: string | null
  items: { material_id: string; cantidad: number }[]
}

export interface CompraDetalle extends CompraResumen {
  evidencia_path: string | null
  creado_en: string
  items: CompraItem[]
  recepciones: Recepcion[]
}

export interface FiltrosCompras {
  estado?: EstadoCompra
  /** `aaaa-mm-dd`, inclusive. */
  desde?: string
  hasta?: string
}

/** `GET /compras/pendientes`: sin precios ni total (RNF-02, BR-004). */
export interface CompraPendiente {
  id: string
  codigo: string
  proveedor: string
  fecha: string
  estado: EstadoCompra
  items: {
    material_id: string
    nombre: string
    unidad: string
    cantidad: number
    cantidad_recibida: number
  }[]
}

export interface RecepcionRegistrada {
  recepcion_id: string
  estado_compra: EstadoCompra
}
