import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Fondo `surface-tint`, para la tarjeta del gráfico principal. */
  tint?: boolean
  title?: string
}

export function Card({ tint = false, title, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card p-6 shadow-card',
        tint ? 'bg-surface-tint' : 'bg-surface',
        className,
      )}
      {...props}
    >
      {title && <h2 className="mb-4 text-base font-semibold">{title}</h2>}
      {children}
    </div>
  )
}
