import type { InputHTMLAttributes, Ref } from 'react'

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  ref?: Ref<HTMLInputElement>
  label: string
  descripcion?: string
}

/** Interruptor: un checkbox nativo (accesible por defecto) con aspecto de píldora. */
export function Switch({ label, descripcion, className, ...props }: SwitchProps) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-control border border-border px-4 py-2">
      <span>
        <span className="block font-medium">{label}</span>
        {descripcion && <span className="block text-[13px] text-muted">{descripcion}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-pill bg-input-border transition-colors duration-(--duration-fast) peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-info peer-disabled:opacity-60 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-pill after:bg-surface after:shadow-card after:transition-transform after:duration-(--duration-fast) peer-checked:after:translate-x-5"
      />
    </label>
  )
}
