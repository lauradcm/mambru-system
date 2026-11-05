type ClaseValor = string | false | null | undefined

/** Une clases condicionales: `cn('a', activo && 'b')`. */
export function cn(...clases: ClaseValor[]): string {
  return clases.filter(Boolean).join(' ')
}
