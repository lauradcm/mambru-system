import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { MENSAJE_LOGIN_FALLIDO } from '@/features/auth/services/auth.errors'

const ingresar = vi.hoisted(() => vi.fn())
vi.mock('@/features/auth/services/auth.service', () => ({ ingresar }))

function renderizar() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  it('BR-003: muestra el mensaje genérico cuando el login falla', async () => {
    ingresar.mockRejectedValue(new Error(MENSAJE_LOGIN_FALLIDO))
    renderizar()
    await userEvent.type(screen.getByLabelText('Correo Electrónico'), 'noexiste@mambru.test')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'cualquiera')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos')
    expect(ingresar).toHaveBeenCalledWith('noexiste@mambru.test', 'cualquiera')
  })

  it('valida los campos antes de llamar al servicio', async () => {
    ingresar.mockClear()
    renderizar()
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByText('Ingresa tu correo electrónico')).toBeInTheDocument()
    expect(ingresar).not.toHaveBeenCalled()
  })
})
