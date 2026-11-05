import { cn } from '@/shared/lib/cn'

/** Bloque de carga; el tamaño se da con `className` (p. ej. `h-4 w-32`). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-control bg-border', className)} />
}
