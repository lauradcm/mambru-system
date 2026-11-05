import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/Button'
import { Skeleton } from '@/shared/ui/Skeleton'

export interface Columna<T> {
  id: string
  encabezado: string
  celda: (fila: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columnas: Columna<T>[]
  filas: T[] | undefined
  idFila: (fila: T) => string
  etiqueta: string
  cargando?: boolean
  error?: string | null
  onReintentar?: () => void
  vacio: ReactNode
  /** Vista de tarjeta para < 768 px; sin ella, la tabla se desplaza en horizontal. */
  tarjeta?: (fila: T) => ReactNode
}

/** Tabla con los cuatro estados: cargando, error, vacío y con datos. */
export function DataTable<T>(props: DataTableProps<T>) {
  const { columnas, filas, idFila, etiqueta, cargando, error, onReintentar, vacio, tarjeta } = props

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-danger-text">{error}</p>
        {onReintentar && (
          <Button variant="secondary" onClick={onReintentar}>
            Reintentar
          </Button>
        )}
      </div>
    )
  }
  if (!cargando && filas?.length === 0) return vacio

  const tabla = (
    <div className={cn('overflow-x-auto', tarjeta && 'hidden md:block')}>
      <table className="w-full text-left text-[15px]" aria-label={etiqueta} aria-busy={cargando}>
        <thead>
          <tr className="border-b border-border text-[13px] text-muted">
            {columnas.map((c) => (
              <th key={c.id} scope="col" className={cn('h-11 px-3 font-medium', c.className)}>
                {c.encabezado}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cargando || !filas
            ? [1, 2, 3].map((n) => (
                <tr key={n} className="h-13 border-b border-border last:border-b-0">
                  {columnas.map((c) => (
                    <td key={c.id} className="px-3">
                      <Skeleton className="h-4 w-24" />
                    </td>
                  ))}
                </tr>
              ))
            : filas.map((f) => (
                <tr key={idFila(f)} className="h-13 border-b border-border last:border-b-0">
                  {columnas.map((c) => (
                    <td key={c.id} className={cn('px-3', c.className)}>
                      {c.celda(f)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  )
  if (!tarjeta) return tabla

  return (
    <>
      <ul aria-label={etiqueta} aria-busy={cargando} className="flex flex-col md:hidden">
        {cargando || !filas
          ? [1, 2, 3].map((n) => (
              <li key={n} className="border-b border-border p-3 last:border-b-0">
                <Skeleton className="h-16 w-full" />
              </li>
            ))
          : filas.map((f) => (
              <li key={idFila(f)} className="border-b border-border p-3 last:border-b-0">
                {tarjeta(f)}
              </li>
            ))}
      </ul>
      {tabla}
    </>
  )
}
