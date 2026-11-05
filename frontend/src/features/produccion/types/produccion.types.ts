import type { Enums } from '@/shared/types/database'

export type EstadoLote = Enums<'estado_lote'>
export type OrigenLote = Enums<'origen_lote'>
export type Periodo = Enums<'periodo_meta'>

export interface LoteResumen {
  id: string
  numero: string
  origen: OrigenLote
  estado: EstadoLote
  cantidad_planificada: number
  cantidad_producida: number | null
  /** Planificado − producido (nulo hasta terminar). */
  diferencia: number | null
  creado_en: string
  producto: { id: string; nombre: string }
}

export interface ConsumoLote {
  material_id: string
  cantidad_esperada: number
  cantidad_real: number | null
  material: { nombre: string; unidad: string }
}

export interface LoteDetalle extends LoteResumen {
  causa_diferencia: string | null
  terminado_en: string | null
  consumos: ConsumoLote[]
}

export interface FiltrosLotes {
  estado?: EstadoLote
  origen?: OrigenLote
}

export interface ResumenProduccion {
  enProceso: number
  producidoHoy: number
  mermasDelMes: number
}

/** Fila de `GET /produccion/avance` (BR-019). */
export interface Avance {
  producto_id: string
  nombre: string
  producido: number
  meta: number | null
  porcentaje: number | null
}

export interface Meta {
  id: string
  producto_id: string
  periodo: Periodo
  cantidad: number
  vigente_desde: string
  producto: { nombre: string }
}

export interface Faltante {
  material_id: string
  nombre: string
  unidad: string
  necesario: number
  disponible: number
  faltante: number
}

/** Respuesta de `POST /lotes`. */
export interface LoteCreado {
  id: string
  numero: string
  faltantes: Faltante[]
  alerta_renovacion: boolean
}

/** Material esperado para un lote aún no creado (vista previa del paso 3). */
export interface MaterialEsperado {
  material_id: string
  nombre: string
  unidad: string
  esperado: number
  stock: number
}
