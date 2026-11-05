import { useSalir, useSesion } from '@/features/auth'
import { CampanaAlertas } from '@/features/inventario'
import { menuPara } from '@/shared/config/navigation'
import { AppShell } from '@/shared/layout/AppShell'

/** Conecta el shell (sin dominio) con la sesión: menú por rol y "Salir". */
export function AppLayout() {
  const { perfil } = useSesion()
  const salir = useSalir()
  if (!perfil) return null
  return (
    <AppShell
      secciones={menuPara(perfil.rol)}
      nombre={perfil.nombre}
      correo={perfil.correo}
      onSalir={() => salir.mutate()}
      notificaciones={<CampanaAlertas />}
    />
  )
}
