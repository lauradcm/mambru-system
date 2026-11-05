import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/shared/ui/Button'

describe('Button', () => {
  it('usa la variante primaria por defecto y aplica la indicada', () => {
    const { rerender } = render(<Button>Guardar</Button>)
    const boton = screen.getByRole('button', { name: 'Guardar' })
    expect(boton).toHaveAttribute('data-variant', 'primary')
    expect(boton).toHaveClass('bg-primary')

    rerender(<Button variant="danger">Guardar</Button>)
    expect(boton).toHaveAttribute('data-variant', 'danger')
    expect(boton).toHaveClass('bg-danger-soft')
  })

  it('en carga muestra el spinner, se deshabilita y no dispara onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Guardar
      </Button>,
    )
    const boton = screen.getByRole('button', { name: /Guardar/ })
    expect(boton).toBeDisabled()
    expect(boton).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status', { name: 'Cargando' })).toBeInTheDocument()

    await userEvent.click(boton)
    expect(onClick).not.toHaveBeenCalled()
  })
})
