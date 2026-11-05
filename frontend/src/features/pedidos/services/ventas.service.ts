import type {
  Comprobante,
  DestinoDevolucion,
  MedioPago,
  PagoRegistrado,
} from '@/features/pedidos/types/pedidos.types'
import { api } from '@/shared/lib/api'

// Entrega, pago y devolución: todo por la API (BR-025 a BR-028).

export function registrarEntrega(
  id: string,
  items?: { producto_id: string; cantidad: number }[],
): Promise<{ pedido: { estado: string; codigo: string } }> {
  return api.post(`/pedidos/${id}/entrega`, items ? { items } : {})
}

export function registrarPago(
  id: string,
  monto: number,
  medio: MedioPago,
): Promise<PagoRegistrado> {
  return api.post(`/pedidos/${id}/pagos`, { monto, medio })
}

export function obtenerComprobante(pedidoId: string, pagoId: string): Promise<Comprobante> {
  return api.get(`/pedidos/${pedidoId}/comprobantes/${pagoId}`)
}

export function registrarDevolucion(
  id: string,
  motivo: string,
  items: { producto_id: string; cantidad: number; destino: DestinoDevolucion }[],
): Promise<{ id: string }> {
  return api.post(`/pedidos/${id}/devoluciones`, { motivo, items })
}
