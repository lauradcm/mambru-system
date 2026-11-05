import { useEffect } from 'react'
import { escucharSesion, obtenerPerfil, salir } from '@/features/auth/services/auth.service'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import type { Sesion } from '@/features/auth/types/auth.types'

async function cargarPerfil(sesion: Sesion) {
  const { autenticar, marcarPendiente, limpiar } = useAuthStore.getState()
  try {
    const perfil = await obtenerPerfil(sesion.user.id)
    if (perfil?.activo) return autenticar(sesion, perfil)
    // BR-003: un usuario inactivo no opera; se cierra la sesión y se avisa.
    marcarPendiente()
    await salir()
  } catch {
    limpiar()
  }
}

/** Sincroniza el store con Supabase Auth. Se monta una sola vez (SesionProvider). */
export function useEscucharSesion() {
  useEffect(
    () =>
      escucharSesion((evento, sesion) => {
        const store = useAuthStore.getState()
        if (!sesion) return store.limpiar()
        if (evento === 'TOKEN_REFRESHED' && store.estado === 'autenticado') {
          return store.actualizarSesion(sesion)
        }
        // Supabase recomienda no esperar otras llamadas dentro del callback: se difiere.
        setTimeout(() => void cargarPerfil(sesion), 0)
      }),
    [],
  )
}
