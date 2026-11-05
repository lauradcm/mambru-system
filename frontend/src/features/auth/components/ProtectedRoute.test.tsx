import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import type { Perfil, Sesion } from '@/features/auth/types/auth.types'

const perfil = (rol: Perfil['rol']): Perfil => ({
  id: 'u1',
  nombre: 'Ana',
  correo: 'ana@mambru.test',
  rol,
  activo: true,
})

function renderizar(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route path="/cuenta-pendiente" element={<p>Cuenta pendiente</p>} />
        <Route path="/acceso-restringido" element={<p>Acceso restringido</p>} />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute roles={['ADMINISTRADOR']}>
              <p>Gestión de usuarios</p>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => useAuthStore.setState({ estado: 'anonimo', sesion: null, perfil: null }))

  it('redirige a /login sin sesión', () => {
    renderizar('/usuarios')
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  it('redirige a cuenta pendiente si el perfil está inactivo', () => {
    useAuthStore.setState({ estado: 'pendiente' })
    renderizar('/usuarios')
    expect(screen.getByText('Cuenta pendiente')).toBeInTheDocument()
  })

  it('BR-004: el Trabajador ve "Acceso restringido" en una ruta de Administrador', () => {
    useAuthStore.getState().autenticar({} as Sesion, perfil('TRABAJADOR'))
    renderizar('/usuarios')
    expect(screen.getByText('Acceso restringido')).toBeInTheDocument()
  })

  it('deja pasar al rol permitido', () => {
    useAuthStore.getState().autenticar({} as Sesion, perfil('ADMINISTRADOR'))
    renderizar('/usuarios')
    expect(screen.getByText('Gestión de usuarios')).toBeInTheDocument()
  })
})
