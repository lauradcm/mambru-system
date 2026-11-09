export type TipoReporte = 'ventas' | 'produccion' | 'inventario' | 'mermas'
export type FormatoValor = 'texto' | 'numero' | 'soles' | 'fecha'
export type FormatoExportacion = 'xlsx' | 'pdf'

export interface Periodo {
  desde: string
  hasta: string
}

/** Filtros del reporte; sin comparación, el backend usa el periodo anterior de igual duración. */
export interface FiltrosReporte extends Periodo {
  compararDesde?: string
  compararHasta?: string
}

export interface ColumnaReporte {
  clave: string
  titulo: string
  formato: FormatoValor
}

export interface Reporte {
  tipo: TipoReporte
  titulo: string
  periodo: Periodo
  comparado_con: Periodo
  resumen: {
    titulo: string
    formato: FormatoValor
    actual: number
    anterior: number
    variacion: number | null
  }
  series: { etiqueta: string; actual: number; anterior: number }[]
  columnas: ColumnaReporte[]
  filas: Record<string, string | number | boolean | null>[]
}

export interface PuntoDemanda {
  mes: string
  venta: number
}

export interface Demanda {
  producto_id: string
  producto: string
  historico: PuntoDemanda[]
  estimado: PuntoDemanda[]
  meta: number | null
}

export interface Importacion {
  importadas: number
  total: number
  desde: string
  hasta: string
}

export interface FilaInvalida {
  fila: number
  motivo: string
}
