import type { ReactNode } from 'react'
import { useEscucharSesion } from '@/features/auth/hooks/useEscucharSesion'

export function SesionProvider({ children }: { children: ReactNode }) {
  useEscucharSesion()
  return children
}
