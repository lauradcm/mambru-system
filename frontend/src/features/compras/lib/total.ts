interface Linea {
  cantidad: string | number
  precio_unitario: string | number
}

const aNumero = (v: string | number) =>
  typeof v === 'number' ? v : Number(v.trim().replace(',', '.'))

/** Subtotal de una fila, o 0 si aún no tiene números válidos. */
export function subtotal({ cantidad, precio_unitario }: Linea): number {
  const n = aNumero(cantidad) * aNumero(precio_unitario)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** Vista previa del total (el real lo calcula el servidor, BR-029), redondeado a céntimos. */
export function totalCompra(lineas: Linea[]): number {
  return Math.round(lineas.reduce((t, l) => t + subtotal(l), 0) * 100) / 100
}
