import { FileUp } from 'lucide-react'
import { type DragEvent, useId, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'

interface FileDropProps {
  /** Extensiones aceptadas, p. ej. `.xlsx,.csv`. */
  acepta: string
  /** Texto de ayuda bajo el título (formatos, tamaño). */
  ayuda: string
  /** Mensaje de error si el archivo no es válido, o `null` si se acepta. */
  validar?: (archivo: File) => string | null
  onArchivo: (archivo: File) => void
  deshabilitado?: boolean
}

/** Zona para arrastrar y soltar un archivo, que también se abre con clic o teclado. */
export function FileDrop({ acepta, ayuda, validar, onArchivo, deshabilitado }: FileDropProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [encima, setEncima] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const recibir = (archivo: File | undefined) => {
    if (!archivo) return
    const problema = validar?.(archivo) ?? null
    setError(problema)
    if (!problema) onArchivo(archivo)
  }

  const soltar = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    setEncima(false)
    if (!deshabilitado) recibir(e.dataTransfer.files[0])
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault()
          setEncima(true)
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={soltar}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-card border-2 border-dashed px-6 py-10 text-center',
          'transition-colors duration-(--duration-fast) focus-within:ring-2 focus-within:ring-info',
          encima
            ? 'border-primary bg-primary-soft'
            : 'border-border bg-surface hover:border-primary',
          deshabilitado && 'cursor-not-allowed opacity-60',
        )}
      >
        <span className="grid size-12 place-items-center rounded-pill bg-primary-soft">
          <FileUp size={22} aria-hidden />
        </span>
        <span className="text-base font-semibold">
          Arrastra el archivo aquí o haz clic para elegirlo
        </span>
        <span className="text-[13px] text-muted">{ayuda}</span>
        <input
          ref={input}
          id={id}
          type="file"
          accept={acepta}
          disabled={deshabilitado}
          className="sr-only"
          onChange={(e) => {
            recibir(e.target.files?.[0])
            // Permite volver a elegir el mismo archivo después de corregirlo.
            e.target.value = ''
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-[13px] text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}
