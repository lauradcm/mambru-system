import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppLayout } from '@/app/AppLayout'
import { authRoutes, authRutasProtegidas, ProtectedRoute } from '@/features/auth'
import { clientesRoutes } from '@/features/clientes'
import { comandasRoutes } from '@/features/comandas'
import { comprasRoutes } from '@/features/compras'
import { dashboardRoutes } from '@/features/dashboard'
import { inventarioRoutes } from '@/features/inventario'
import { pedidosRoutes } from '@/features/pedidos'
import { produccionRoutes } from '@/features/produccion'
import { reportesRoutes } from '@/features/reportes'
import { usuariosRoutes } from '@/features/usuarios'
import { seccionesPendientes } from '@/shared/config/navigation'
import { ProximamentePage } from '@/shared/layout/ProximamentePage'
import type { RutaProtegida } from '@/shared/types/rutas'

const FASE_ACTUAL = 7

// Módulos de fases futuras: misma protección por rol y un marcador de posición.
const proximamente: RutaProtegida[] = seccionesPendientes(FASE_ACTUAL).map((s) => ({
  path: s.path,
  roles: s.roles,
  element: <ProximamentePage titulo={s.label} fase={s.fase} />,
}))

const privadas: RutaProtegida[] = [
  ...dashboardRoutes,
  ...usuariosRoutes,
  ...inventarioRoutes,
  ...comprasRoutes,
  ...produccionRoutes,
  ...clientesRoutes,
  ...pedidosRoutes,
  ...comandasRoutes,
  ...reportesRoutes,
  ...authRutasProtegidas,
  ...proximamente,
]

const protegidas: RouteObject[] = privadas.map(({ path, element, roles }) => ({
  path,
  element: <ProtectedRoute roles={roles}>{element}</ProtectedRoute>,
}))

export const router = createBrowserRouter([
  ...authRoutes,
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: protegidas,
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
