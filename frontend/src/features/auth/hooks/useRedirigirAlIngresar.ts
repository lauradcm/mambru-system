import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useSesion } from '@/features/auth/hooks/useSesion'

/** Tras ingresar o registrarse: a la página pedida (o `/`), o a cuenta pendiente (BR-002/003). */
export function useRedirigirAlIngresar() {
  const { estado } = useSesion()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = (location.state as { desde?: string } | null)?.desde ?? '/'

  useEffect(() => {
    if (estado === 'autenticado') navigate(destino, { replace: true })
    if (estado === 'pendiente') navigate('/cuenta-pendiente', { replace: true })
  }, [estado, destino, navigate])

  return estado
}
