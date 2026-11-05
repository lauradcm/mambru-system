import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useSesion } from '@/features/auth/hooks/useSesion'
import { type Rol, tieneRol } from '@/shared/config/roles'
import { Spinner } from '@/shared/ui'

interface ProtectedRouteProps {
  roles?: readonly Rol[]
  children?: ReactNode
}

/** Exige sesión y perfil activo (BR-003) y, si se indican, uno de los roles (BR-004). */
export function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { estado, perfil } = useSesion()
  const { pathname } = useLocation()

  if (estado === 'cargando') {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg">
        <Spinner className="size-8 text-primary" etiqueta="Cargando sesión" />
      </div>
    )
  }
  if (estado === 'pendiente') return <Navigate to="/cuenta-pendiente" replace />
  if (estado !== 'autenticado' || !perfil) {
    return <Navigate to="/login" replace state={{ desde: pathname }} />
  }
  if (roles && !tieneRol(perfil.rol, roles)) return <Navigate to="/acceso-restringido" replace />

  return children ?? <Outlet />
}
