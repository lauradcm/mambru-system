/**
 * Celular peruano: 9 dígitos que empiezan con 9. Acepta "987 654 321", "+51 987-654-321" o
 * "51987654321" y lo guarda como "+51987654321" (formato del CHECK en la base).
 * Devuelve `null` si está vacío y `undefined` si no es válido.
 */
export function normalizarTelefono(texto: string): string | null | undefined {
  const digitos = texto.replace(/[\s\-().]/g, '').replace(/^\+/, '')
  if (digitos === '') return null
  const local = digitos.length === 11 && digitos.startsWith('51') ? digitos.slice(2) : digitos
  return /^9\d{8}$/.test(local) ? `+51${local}` : undefined
}

/** "+51987654321" → "+51 987 654 321". */
export function formatTelefono(telefono: string | null): string {
  if (!telefono) return '—'
  const m = /^\+51(\d{3})(\d{3})(\d{3})$/.exec(telefono)
  return m ? `+51 ${m[1]} ${m[2]} ${m[3]}` : telefono
}
