import type { InputHTMLAttributes, Ref } from 'react'
import { cn } from '@/shared/lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>
  invalid?: boolean
}

export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'h-12 w-full rounded-control border border-input-border bg-surface px-4 text-[15px] text-text',
        'placeholder:text-muted transition-colors duration-(--duration-fast)',
        'aria-invalid:border-danger disabled:bg-bg disabled:text-muted',
        className,
      )}
      {...props}
    />
  )
}
