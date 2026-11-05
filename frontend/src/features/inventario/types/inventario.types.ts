import type { Enums, Tables } from '@/shared/types/database'

export type TipoItem = Enums<'tipo_item'>
export type TipoMovimiento = Enums<'tipo_movimiento'>
export type OrigenMovimiento = Enums<'origen_movimiento'>

export type Material = Tables<'materiales'>

/** Fila de `v_stock_productos` (BR-011: disponible = físico − reservado). */
export type Producto = Omit<Tables<'v_stock_productos'>, 'stock_disponible'> & {
  stock_disponible: number
}

export interface RecetaItem {
  producto_id: string
  material_id: string
  cantidad_por_unidad: number
  material: Pick<Material, 'codigo' | 'nombre' | 'unidad'>
}

export interface Movimiento {
  id: string
  tipo_item: TipoItem
  tipo: TipoMovimiento
  cantidad: number
  stock_resultante: number
  motivo: string | null
  origen: OrigenMovimiento
  creado_en: string
  /** Nombre del ítem (material o producto). */
  item: string
  unidad: string | null
  /** Nulo si la RLS de perfiles no deja ver a quien lo registró (Q-36). */
  usuario: string | null
}

export type Alerta = Tables<'alertas'>

export interface FiltrosMovimientos {
  tipoItem?: TipoItem
  itemId?: string
  /** `aaaa-mm-dd`, inclusive, en hora de Lima. */
  desde?: string
  hasta?: string
  pagina: number
}

export interface PaginaMovimientos {
  filas: Movimiento[]
  total: number
}

/** Respuesta de `POST /inventario/movimientos`. */
export interface MovimientoRegistrado {
  id: string
  tipo_item: TipoItem
  item_id: string
  tipo: TipoMovimiento
  cantidad: number
  stock_resultante: number
  motivo: string | null
}
