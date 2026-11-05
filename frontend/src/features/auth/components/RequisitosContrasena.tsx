import { Check, Circle } from 'lucide-react'
import { REQUISITOS_CONTRASENA } from '@/features/auth/types/auth.schemas'
import { cn } from '@/shared/lib/cn'

/** Lista de requisitos que se marcan en verde a medida que se cumplen. */
export function RequisitosContrasena({ contrasena }: { contrasena: string }) {
  return (
    <ul className="flex flex-col gap-1 text-[13px]" aria-label="Requisitos de la contraseña">
      {REQUISITOS_CONTRASENA.map((r) => {
        const ok = r.cumple(contrasena)
        const Icono = ok ? Check : Circle
        return (
          <li
            key={r.id}
            data-cumple={ok}
            className={cn('flex items-center gap-2', ok ? 'text-success-text' : 'text-muted')}
          >
            <Icono size={14} aria-hidden />
            {r.texto}
            <span className="sr-only">{ok ? '(cumplido)' : '(pendiente)'}</span>
          </li>
        )
      })}
    </ul>
  )
}
