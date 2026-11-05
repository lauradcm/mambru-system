import type { ComandaTablero } from '@/features/comandas/types/comandas.types'
import type { EstadoComanda } from '@/features/pedidos'

/** Columnas del tablero (CANCELADA no se muestra) y su acento por token de estado. */
export const COLUMNAS: { estado: EstadoComanda; acento: string }[] = [
  { estado: 'PENDIENTE', acento: 'border-muted' },
  { estado: 'REQUIERE_PRODUCCION', acento: 'border-warning' },
  { estado: 'EN_ALISTAMIENTO', acento: 'border-info' },
  { estado: 'LISTA', acento: 'border-success' },
  { estado: 'ENTREGADA', acento: 'border-success-text' },
]

export type Accion =
  | { tipo: 'estado'; texto: string; destino: EstadoComanda }
  | { tipo: 'entrega'; texto: string }

/** El botón directo de cada tarjeta según su estado (BR-024). */
export function accionDe(estado: EstadoComanda): Accion | null {
  switch (estado) {
    case 'PENDIENTE':
      return { tipo: 'estado', texto: 'Empezar alistamiento', destino: 'EN_ALISTAMIENTO' }
    case 'EN_ALISTAMIENTO':
      return { tipo: 'estado', texto: 'Marcar como lista', destino: 'LISTA' }
    case 'LISTA':
      return { tipo: 'entrega', texto: 'Registrar entrega' }
    default:
      return null
  }
}

const DIA = new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric', timeZone: 'UTC' })

function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

/** BR-023: "Hoy" (inmediata o de hoy), "Mañana", "Sáb 12" o "Atrasada · Lun 3". */
export function etiquetaPrioridad(c: ComandaTablero, hoy: string): string {
  const { tipo_entrega, fecha_entrega } = c.pedido
  if (tipo_entrega === 'INMEDIATA' || !fecha_entrega || fecha_entrega === hoy) return 'Hoy'
  if (fecha_entrega === sumarDias(hoy, 1)) return 'Mañana'
  const partes = DIA.formatToParts(new Date(`${fecha_entrega}T00:00:00Z`))
  const dia = (partes.find((p) => p.type === 'weekday')?.value ?? '').replace('.', '')
  const numero = partes.find((p) => p.type === 'day')?.value ?? ''
  const texto = `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${numero}`
  return fecha_entrega < hoy ? `Atrasada · ${texto}` : texto
}

/** Fecha de entrega para el filtro: las inmediatas cuentan como de hoy. */
export function fechaEntrega(c: ComandaTablero, hoy: string): string {
  return c.pedido.tipo_entrega === 'INMEDIATA' || !c.pedido.fecha_entrega
    ? hoy
    : c.pedido.fecha_entrega
}

/** Orden de BR-023: prioridad y, a igual prioridad, el pedido más antiguo primero. */
export function ordenar(comandas: ComandaTablero[]): ComandaTablero[] {
  return [...comandas].sort(
    (a, b) => a.prioridad - b.prioridad || a.pedido.creado_en.localeCompare(b.pedido.creado_en),
  )
}
