import { useId, useState } from 'react'
import { ACEPTA_EVIDENCIA, validarEvidencia } from '@/features/compras/lib/evidencia'
import { Field } from '@/shared/ui'

interface EvidenciaInputProps {
  onCambiar: (archivo: File | undefined) => void
}

/** Selector de archivo (imagen o PDF, 5 MB). Valida antes de aceptar el archivo. */
export function EvidenciaInput({ onCambiar }: EvidenciaInputProps) {
  const id = useId()
  const [error, setError] = useState<string>()

  return (
    <Field label="Evidencia (opcional)" htmlFor={id} error={error} hint="Foto o PDF de hasta 5 MB.">
      <input
        id={id}
        type="file"
        accept={ACEPTA_EVIDENCIA}
        className="min-h-12 w-full rounded-control border border-input-border bg-surface px-4 py-3 text-[15px] file:mr-3 file:rounded-control file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:font-medium"
        onChange={(e) => {
          const archivo = e.target.files?.[0]
          const invalido = archivo ? validarEvidencia(archivo) : null
          setError(invalido ?? undefined)
          onCambiar(invalido ? undefined : archivo)
        }}
      />
    </Field>
  )
}
