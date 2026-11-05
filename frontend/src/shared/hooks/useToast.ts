import { create } from 'zustand'

export type TipoToast = 'success' | 'danger' | 'info'

export interface Toast {
  id: number
  tipo: TipoToast
  mensaje: string
}

interface ToastState {
  toasts: Toast[]
  mostrar: (tipo: TipoToast, mensaje: string) => void
  cerrar: (id: number) => void
}

let siguienteId = 1

/** Estado de UI de las notificaciones (no es estado de servidor). */
export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  mostrar: (tipo, mensaje) => {
    const id = siguienteId++
    set((s) => ({ toasts: [...s.toasts, { id, tipo, mensaje }] }))
    setTimeout(() => get().cerrar(id), 4000)
  },
  cerrar: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  exito: (mensaje: string) => useToastStore.getState().mostrar('success', mensaje),
  error: (mensaje: string) => useToastStore.getState().mostrar('danger', mensaje),
  info: (mensaje: string) => useToastStore.getState().mostrar('info', mensaje),
}
