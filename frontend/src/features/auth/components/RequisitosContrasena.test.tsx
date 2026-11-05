import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RequisitosContrasena } from '@/features/auth/components/RequisitosContrasena'

describe('RequisitosContrasena', () => {
  it('marca en verde solo los requisitos cumplidos', () => {
    render(<RequisitosContrasena contrasena="abc1" />)
    expect(screen.getByText('Una letra').closest('li')).toHaveClass('text-success-text')
    expect(screen.getByText('Un número').closest('li')).toHaveClass('text-success-text')
    expect(screen.getByText('Al menos 8 caracteres').closest('li')).toHaveClass('text-muted')
  })
})
