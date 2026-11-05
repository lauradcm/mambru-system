import type { TipoItem } from './inventario.types'

/** Lo mínimo que el modal necesita saber del material o producto. */
export interface ItemMovimiento {
  tipoItem: TipoItem
  id: string
  nombre: string
  unidad: string
  stockActual: number
  /** Lo que puede salir: en productos, físico − reservado (BR-011). */
  disponible: number
}
