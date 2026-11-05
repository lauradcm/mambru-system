import { cn } from '@/shared/lib/cn'

interface SpinnerProps {
  className?: string
  etiqueta?: string
}

export function Spinner({ className, etiqueta = 'Cargando' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={etiqueta}
      className={cn(
        'inline-block size-4 animate-spin rounded-pill border-2 border-current border-r-transparent',
        className,
      )}
    />
  )
}
