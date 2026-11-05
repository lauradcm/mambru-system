import { cn } from '@/shared/lib/cn'

export interface Tab<T extends string> {
  id: T
  label: string
  contador?: number
}

interface TabsProps<T extends string> {
  tabs: Tab<T>[]
  activa: T
  onCambiar: (id: T) => void
  etiqueta: string
  /** `lg` (48 px) en las vistas que usa el Trabajador. */
  size?: 'md' | 'lg'
}

export function Tabs<T extends string>({
  tabs,
  activa,
  onCambiar,
  etiqueta,
  size = 'md',
}: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={etiqueta} className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const seleccionada = t.id === activa
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={seleccionada}
            onClick={() => onCambiar(t.id)}
            className={cn(
              'flex items-center gap-2 rounded-pill px-4 text-[15px] transition-colors duration-(--duration-fast)',
              size === 'lg' ? 'h-12 text-base' : 'h-11',
              seleccionada ? 'bg-surface font-semibold shadow-card' : 'text-muted hover:text-text',
            )}
          >
            {t.label}
            {t.contador !== undefined && (
              <span
                className={cn(
                  'min-w-6 rounded-pill px-1.5 text-center text-[13px] font-semibold',
                  seleccionada ? 'bg-primary text-on-primary' : 'bg-border text-text',
                )}
              >
                {t.contador}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
