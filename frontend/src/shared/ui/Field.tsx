import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  /** Etiqueta solo para lectores de pantalla (el diseño usa el placeholder). */
  ocultarEtiqueta?: boolean
  children: ReactNode
}

/** Etiqueta + control + ayuda o error. El control debe usar `id={htmlFor}`. */
export function Field({ label, htmlFor, error, hint, ocultarEtiqueta, children }: FieldProps) {
  const mensaje = error ?? hint
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className={ocultarEtiqueta ? 'sr-only' : 'text-[13px] font-medium text-text'}
      >
        {label}
      </label>
      {children}
      {mensaje && (
        <p
          id={`${htmlFor}-mensaje`}
          role={error ? 'alert' : undefined}
          className={error ? 'text-[13px] text-danger-text' : 'text-[13px] text-muted'}
        >
          {mensaje}
        </p>
      )}
    </div>
  )
}
