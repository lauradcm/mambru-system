const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/** Búsqueda local en varios campos, sin tildes ni mayúsculas. Campos nulos se ignoran. */
export function coincide(texto: string, ...campos: (string | null | undefined)[]): boolean {
  const buscado = normalizar(texto)
  return buscado === '' || campos.some((c) => c != null && normalizar(c).includes(buscado))
}
