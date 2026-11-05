import type { Enums } from '@/shared/types/database'

export type EstadoPedido = Enums<'estado_pedido'>
export type EstadoComanda = Enums<'estado_comanda'>
export type TipoEntrega = Enums<'tipo_entrega'>
export type OrigenPedido = Enums<'origen_pedido'>
export type MedioPago = Enums<'medio_pago'>
export type DestinoDevolucion = Enums<'destino_devolucion'>

export interface PedidoResumen {
  id: string
  codigo: string
  estado: EstadoPedido
  origen: OrigenPedido
  tipo_entrega: TipoEntrega
  fecha_entrega: string | null
  total: number
  saldo: number
  creado_en: string
  cliente: { id: string; nombre: string } | null
}

export interface PedidoItem {
  id: string
  producto_id: string
  cantidad: number
  precio_unitario: number
  cantidad_reservada: number
  cantidad_entregada: number
  producto: { nombre: string }
}

export interface Pago {
  id: string
  comprobante_numero: string
  monto: number
  medio: MedioPago
  creado_en: string
}

export interface Comanda {
  id: string
  estado: EstadoComanda
  prioridad: number
  historial: { id: number; estado: EstadoComanda; creado_en: string }[]
}

export interface PedidoDetalle extends PedidoResumen {
  motivo_cancelacion: string | null
  /** CUS-22: mensajes de WhatsApp acumulados, una línea `[HH:MM] texto` por mensaje. */
  texto_original: string | null
  mensajes: { telefono: string }[]
  items: PedidoItem[]
  pagos: Pago[]
  comanda: Comanda | null
}

export interface Faltante {
  producto_id: string
  nombre: string
  cantidad: number
}

/** Respuesta de `POST /pedidos/{id}/confirmar`. */
export interface Confirmacion {
  pedido: { id: string; codigo: string }
  comanda: { id: string; estado: EstadoComanda }
  faltantes: Faltante[]
}

export interface Comprobante {
  numero: string
  fecha: string
  pedido: string
  cliente: string
  telefono: string | null
  items: { producto: string; cantidad: number; precio_unitario: number; subtotal: number }[]
  total: number
  pagos: Pago[]
  saldo: number
  leyenda: string
}

export interface PagoRegistrado {
  pago: Pago
  saldo: number
  comprobante: Comprobante
}
