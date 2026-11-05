import { cn } from '@/shared/lib/cn'

/** "Paso 2 de 3" con las etiquetas; el paso actual se anuncia con aria-current. */
export function PasosIndicador({ pasos, actual }: { pasos: string[]; actual: number }) {
  return (
    <ol aria-label="Pasos" className="mb-6 flex gap-2">
      {pasos.map((p, i) => (
        <li
          key={p}
          aria-current={i === actual ? 'step' : undefined}
          className={cn(
            'flex flex-1 flex-col gap-2 text-[13px]',
            i === actual ? 'font-semibold text-text' : 'text-muted',
          )}
        >
          <span
            aria-hidden
            className={cn('h-1.5 rounded-pill', i <= actual ? 'bg-primary' : 'bg-border')}
          />
          <span>
            <span className="sr-only">
              Paso {i + 1} de {pasos.length}:{' '}
            </span>
            {p}
          </span>
        </li>
      ))}
    </ol>
  )
}
