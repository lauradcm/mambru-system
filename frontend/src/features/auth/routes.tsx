import type { RouteObject } from 'react-router'
import { AccesoRestringidoPage } from '@/features/auth/pages/AccesoRestringidoPage'
import { CuentaPendientePage } from '@/features/auth/pages/CuentaPendientePage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { NuevaContrasenaPage } from '@/features/auth/pages/NuevaContrasenaPage'
import { RecuperarPage } from '@/features/auth/pages/RecuperarPage'
import { RegistroPage } from '@/features/auth/pages/RegistroPage'
import { AuthLayout } from '@/shared/layout/AuthLayout'
import type { RutaProtegida } from '@/shared/types/rutas'

/** Rutas públicas de acceso, todas dentro de AuthLayout. */
export const authRoutes: RouteObject[] = [
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/registro', element: <RegistroPage /> },
      { path: '/recuperar', element: <RecuperarPage /> },
      { path: '/nueva-contrasena', element: <NuevaContrasenaPage /> },
      { path: '/cuenta-pendiente', element: <CuentaPendientePage /> },
    ],
  },
]

/** Rutas privadas de la feature (sin roles: cualquier usuario activo). */
export const authRutasProtegidas: RutaProtegida[] = [
  { path: '/acceso-restringido', element: <AccesoRestringidoPage /> },
]
