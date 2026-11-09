import type { EstadoComanda, EstadoPedido } from '@/features/pedidos'

export interface Indicador {
  id: string
  titulo: string
  valor: number
  formato: 'numero' | 'soles'
  variacion: number | null
  sube_es_bueno: boolean
  serie: number[]
}

export interface AvanceMeta {
  producto_id: string
  nombre: string
  producido: number
  meta: number | null
  porcentaje: number | null
}

export interface DashboardAdmin {
  rol: 'ADMINISTRADOR'
  indicadores: Indicador[]
  ingresos_mensuales: { mes: string; total: number }[]
  produccion_vs_meta: AvanceMeta[]
  pedidos_recientes: {
    id: string
    codigo: string
    cliente: string | null
    total: number
    estado: EstadoPedido
    origen: 'MANUAL' | 'WHATSAPP'
    creado_en: string
  }[]
  alertas: { id: string; tipo: string; mensaje: string; creado_en: string }[]
}

export interface DashboardTrabajador {
  rol: 'TRABAJADOR'
  tareas: { id: string; titulo: string; cantidad: number }[]
  entregas_hoy: {
    pedido_id: string
    codigo: string
    cliente: string | null
    tipo_entrega: 'INMEDIATA' | 'PROGRAMADA'
    fecha_entrega: string | null
    estado_comanda: EstadoComanda | null
  }[]
}

export type Dashboard = DashboardAdmin | DashboardTrabajador
