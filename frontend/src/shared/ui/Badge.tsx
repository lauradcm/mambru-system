import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export type BadgeTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral'

const tonos: Record<BadgeTone, { chip: string; punto: string }> = {
  success: { chip: 'bg-success-soft text-success-text', punto: 'bg-success-text' },
  warning: { chip: 'bg-warning-soft text-warning-text', punto: 'bg-warning-text' },
  info: { chip: 'bg-info-soft text-info-text', punto: 'bg-info-text' },
  danger: { chip: 'bg-danger-soft text-danger-text', punto: 'bg-danger-text' },
  neutral: { chip: 'bg-bg text-muted', punto: 'bg-muted' },
}

interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
}

/** Chip de estado: punto de color + texto (el estado nunca depende solo del color). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[13px] font-medium whitespace-nowrap',
        tonos[tone].chip,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-pill', tonos[tone].punto)} />
      {children}
    </span>
  )
}
