import type { EstadoComanda } from '@/features/pedidos'

export interface ComandaTablero {
  id: string
  estado: EstadoComanda
  prioridad: number
  actualizado_en: string
  pedido: {
    id: string
    codigo: string
    tipo_entrega: 'INMEDIATA' | 'PROGRAMADA'
    fecha_entrega: string | null
    creado_en: string
    cliente: { nombre: string } | null
    items: { cantidad: number; producto: { nombre: string } }[]
  }
}

/** Fila de `comandas` tal como llega por Realtime (sin relaciones). */
export interface CambioComanda {
  id: string
  estado: EstadoComanda
  prioridad: number
  actualizado_en: string
}

export type EventoComanda = { tipo: 'UPDATE'; fila: CambioComanda } | { tipo: 'INSERT' | 'DELETE' }
