const ZONA = 'America/Lima'

const soles = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const fecha = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: ZONA,
})

/** `1250` → `S/ 1,250.00` (con espacio no separable). */
export function formatSoles(monto: number | string): string {
  return soles.format(Number(monto))
}

const SOLO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/

/** Fecha → `dd/mm/aaaa` en hora de Lima. Una fecha sin hora (`2026-03-05`) no se corre de día. */
export function formatFecha(valor: Date | string): string {
  if (typeof valor === 'string') {
    const partes = SOLO_FECHA.exec(valor)
    if (partes) return `${partes[3]}/${partes[2]}/${partes[1]}`
  }
  return fecha.format(typeof valor === 'string' ? new Date(valor) : valor)
}

const cantidad = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 3 })

/** `1250.5` → `1,250.5`; hasta 3 decimales (cantidades `numeric(12,3)`). */
export function formatCantidad(valor: number | string): string {
  return cantidad.format(Number(valor))
}

const fechaHora = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: ZONA,
})

/** Marca de tiempo → `dd/mm/aaaa, hh:mm` en hora de Lima. */
export function formatFechaHora(valor: string): string {
  return fechaHora.format(new Date(valor))
}

const iso = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA })

/** Fecha de hoy en Lima como `aaaa-mm-dd` (valor de un `<input type="date">`). */
export function fechaHoy(): string {
  return iso.format(new Date())
}
