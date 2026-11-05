import type { Cotizacion } from '@/features/compras/types/compras.types'

/** Series del gráfico, en el orden fijo de los tokens `chart-1..4` (skill dataviz). */
export const COLORES_SERIE = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
] as const

/** Última cotización de cada proveedor para un material, del menor al mayor precio unitario. */
export function ultimasPorProveedor(cotizaciones: Cotizacion[], materialId: string): Cotizacion[] {
  const ultimas = new Map<string, Cotizacion>()
  for (const c of cotizaciones) {
    if (c.material.id !== materialId) continue
    const previa = ultimas.get(c.proveedor.id)
    if (!previa || c.fecha > previa.fecha) ultimas.set(c.proveedor.id, c)
  }
  return [...ultimas.values()].sort((a, b) => a.precio_unitario - b.precio_unitario)
}

export interface SerieProveedor {
  id: string
  nombre: string
  color: string
}

export type PuntoHistorial = { fecha: string } & Record<string, number | string>

/**
 * Historial de precio unitario por proveedor (una línea cada uno). Como máximo 4 series, para
 * no inventar colores: las de los 4 proveedores más baratos hoy. Dentro del gráfico, cada
 * proveedor conserva su color en todos los puntos.
 */
export function historialPrecio(
  cotizaciones: Cotizacion[],
  materialId: string,
): { series: SerieProveedor[]; puntos: PuntoHistorial[] } {
  const series = ultimasPorProveedor(cotizaciones, materialId)
    .slice(0, COLORES_SERIE.length)
    .map((c, i) => ({
      id: c.proveedor.id,
      nombre: c.proveedor.razon_social,
      color: COLORES_SERIE[i] ?? COLORES_SERIE[0],
    }))
  const ids = new Set(series.map((s) => s.id))

  const porFecha = new Map<string, PuntoHistorial>()
  for (const c of cotizaciones) {
    if (c.material.id !== materialId || !ids.has(c.proveedor.id)) continue
    const punto = porFecha.get(c.fecha) ?? { fecha: c.fecha }
    // Si hay dos el mismo día, vale la más reciente (la lista llega en orden descendente).
    if (!(c.proveedor.id in punto)) punto[c.proveedor.id] = c.precio_unitario
    porFecha.set(c.fecha, punto)
  }
  const puntos = [...porFecha.values()].sort((a, b) => a.fecha.localeCompare(b.fecha))
  return { series, puntos }
}
