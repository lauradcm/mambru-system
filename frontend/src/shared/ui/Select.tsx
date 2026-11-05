import type { Ref, SelectHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>
  invalid?: boolean
}

export function Select({ invalid = false, className, children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        'h-12 w-full rounded-control border border-input-border bg-surface px-4 text-[15px] text-text',
        'aria-invalid:border-danger disabled:bg-bg disabled:text-muted',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}
