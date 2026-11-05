export interface Indicador {
  id: string
  titulo: string
  valor: number
  formato: 'numero' | 'soles'
  variacion: number
  subirEsBueno: boolean
  serie: number[]
}
