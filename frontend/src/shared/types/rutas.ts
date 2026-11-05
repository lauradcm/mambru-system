import type { ReactNode } from 'react'
import type { Rol } from '@/shared/config/roles'

/** Ruta privada que declara cada feature en su routes.tsx; app/router.tsx la protege. */
export interface RutaProtegida {
  path: string
  element: ReactNode
  /** Roles permitidos; sin roles = cualquier usuario activo. El Administrador hereda al Trabajador. */
  roles?: readonly Rol[]
}
