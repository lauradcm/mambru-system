import { Clock } from 'lucide-react'
import { useNavigate } from 'react-router'
import { AuthTitulo } from '@/features/auth/components/AuthTitulo'
import { useSesion } from '@/features/auth/hooks/useSesion'
import { Button } from '@/shared/ui'

/** BR-002/BR-003: el registro espera la aprobación del Administrador. */
export function CuentaPendientePage() {
  const { olvidarPendiente } = useSesion()
  const navigate = useNavigate()
  const volver = () => {
    olvidarPendiente()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex w-full flex-col items-center text-center">
      <div className="mb-6 grid size-16 place-items-center rounded-pill bg-warning-soft text-warning-text">
        <Clock size={28} aria-hidden />
      </div>
      <AuthTitulo subtitulo="Un Administrador debe activar tu cuenta. Cuando lo haga, podrás ingresar con tu correo y contraseña.">
        Tu cuenta está pendiente de aprobación
      </AuthTitulo>
      <Button variant="secondary" size="lg" fullWidth onClick={volver}>
        Volver a ingresar
      </Button>
    </div>
  )
}
