const horaLima = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  hourCycle: 'h23',
  timeZone: 'America/Lima',
})

/** "Buenos días" (5–11 h), "Buenas tardes" (12–18 h) o "Buenas noches", en hora de Lima. */
export function saludoSegunHora(fecha: Date = new Date()): string {
  const hora = Number(horaLima.format(fecha))
  if (hora >= 5 && hora < 12) return 'Buenos días'
  if (hora >= 12 && hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
