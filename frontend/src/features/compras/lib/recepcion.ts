import type { CompraPendiente } from '@/features/compras/types/compras.types'

export interface Exceso {
  material_id: string
  nombre: string
  unidad: string
  cantidad: number
  pendiente: number
}

export interface AnalisisRecepcion {
  /** Solo los materiales con cantidad > 0. */
  lineas: { material_id: string; cantidad: number }[]
  /** Cantidades escritas que no son números válidos (> 0). */
  invalidos: string[]
  excesos: Exceso[]
  /** BR-007: tras esta recepción algún material seguirá incompleto. */
  quedaParcial: boolean
}

const pendienteDe = (i: CompraPendiente['items'][number]) =>
  Math.max(i.cantidad - i.cantidad_recibida, 0)

/** Lee las cantidades escritas (texto, coma decimal) y anticipa lo que hará el servidor. */
export function analizarRecepcion(
  compra: CompraPendiente,
  cantidades: Record<string, string>,
): AnalisisRecepcion {
  const lineas: AnalisisRecepcion['lineas'] = []
  const invalidos: string[] = []
  const excesos: Exceso[] = []
  let quedaParcial = false

  for (const item of compra.items) {
    const texto = (cantidades[item.material_id] ?? '').trim()
    const n = texto === '' ? 0 : Number(texto.replace(',', '.'))
    if (!Number.isFinite(n) || n < 0) {
      invalidos.push(item.material_id)
      continue
    }
    const pendiente = pendienteDe(item)
    if (n > 0) lineas.push({ material_id: item.material_id, cantidad: n })
    if (n > pendiente) excesos.push({ ...item, cantidad: n, pendiente })
    if (item.cantidad_recibida + n < item.cantidad) quedaParcial = true
  }
  return { lineas, invalidos, excesos, quedaParcial }
}

export { pendienteDe }
