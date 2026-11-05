import { create } from 'zustand'
import type { EstadoAuth, Perfil, Sesion } from '@/features/auth/types/auth.types'

interface AuthState {
  estado: EstadoAuth
  sesion: Sesion | null
  perfil: Perfil | null
  autenticar: (sesion: Sesion, perfil: Perfil) => void
  actualizarSesion: (sesion: Sesion) => void
  marcarPendiente: () => void
  limpiar: () => void
  olvidarPendiente: () => void
}

/** Solo sesión y perfil (estado de cliente). Lo sincroniza useEscucharSesion. */
export const useAuthStore = create<AuthState>()((set) => ({
  estado: 'cargando',
  sesion: null,
  perfil: null,
  autenticar: (sesion, perfil) => set({ estado: 'autenticado', sesion, perfil }),
  actualizarSesion: (sesion) => set({ sesion }),
  marcarPendiente: () => set({ estado: 'pendiente', sesion: null, perfil: null }),
  limpiar: () =>
    // Si la sesión se cerró por cuenta pendiente, se conserva ese estado para mostrar el aviso.
    set((s) => ({
      estado: s.estado === 'pendiente' ? 'pendiente' : 'anonimo',
      sesion: null,
      perfil: null,
    })),
  olvidarPendiente: () => set({ estado: 'anonimo' }),
}))
