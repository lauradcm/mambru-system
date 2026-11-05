import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { UiPage } from '@/app/dev/UiPage'
import { authRoutes, authRutasProtegidas, ProtectedRoute } from '@/features/auth'
import { sistemaRoutes } from '@/features/sistema'
import type { RutaProtegida } from '@/shared/types/rutas'

const privadas: RutaProtegida[] = [...sistemaRoutes, ...authRutasProtegidas]

const protegidas: RouteObject[] = privadas.map(({ path, element, roles }) => ({
  path,
  element: <ProtectedRoute roles={roles}>{element}</ProtectedRoute>,
}))

export const router = createBrowserRouter([
  ...authRoutes,
  { element: <ProtectedRoute />, children: protegidas },
  // Temporal (fase 0): catálogo de componentes; se borra en la fase 1.
  { path: '/_ui', element: <UiPage /> },
  { path: '*', element: <Navigate to="/" replace /> },
])
