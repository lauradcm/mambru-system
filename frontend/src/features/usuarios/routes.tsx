import { UsuariosPage } from '@/features/usuarios/pages/UsuariosPage'
import { SECCIONES } from '@/shared/config/navigation'
import type { RutaProtegida } from '@/shared/types/rutas'

export const usuariosRoutes: RutaProtegida[] = [
  { path: SECCIONES.usuarios.path, element: <UsuariosPage />, roles: SECCIONES.usuarios.roles },
]
