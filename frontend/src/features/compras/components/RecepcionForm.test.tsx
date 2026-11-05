import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registrarRecepcion } from '@/features/compras/services/recepcion.service'
import type { CompraPendiente } from '@/features/compras/types/compras.types'
import { RecepcionForm } from './RecepcionForm'

vi.mock('@/features/compras/services/recepcion.service', () => ({
  listarPendientes: vi.fn().mockResolvedValue([]),
  registrarRecepcion: vi.fn().mockResolvedValue({ recepcion_id: 'r1', estado_compra: 'PARCIAL' }),
}))

const COMPRA: CompraPendiente = {
  id: 'c1',
  codigo: 'COMP-000001',
  proveedor: 'Papelera Andina S.A.C.',
  fecha: '2026-11-03',
  estado: 'PENDIENTE',
  items: [
    {
      material_id: 'm1',
      nombre: 'Hojas bond A4 75 g',
      unidad: 'hoja',
      cantidad: 100,
      cantidad_recibida: 0,
    },
  ],
}

function renderForm() {
  const onTerminar = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RecepcionForm compra={COMPRA} onTerminar={onTerminar} />
    </QueryClientProvider>,
  )
  return { onTerminar, user: userEvent.setup(), campo: screen.getByLabelText(/Cantidad recibida/) }
}

describe('RecepcionForm', () => {
  beforeEach(() => vi.mocked(registrarRecepcion).mockClear())

  it('BR-007: recibir 60 de 100 avisa que la compra quedará como Parcial', async () => {
    const { user, campo } = renderForm()
    expect(screen.queryByText('La compra quedará como Parcial')).toBeNull()
    await user.type(campo, '60')
    expect(screen.getByText('La compra quedará como Parcial')).toBeInTheDocument()
    await user.clear(campo)
    await user.type(campo, '100')
    expect(screen.queryByText('La compra quedará como Parcial')).toBeNull()
  })

  it('BR-007: un exceso pide confirmación y se envía con confirmar_exceso', async () => {
    const { user, campo, onTerminar } = renderForm()
    await user.type(campo, '120')
    await user.click(screen.getByRole('button', { name: 'Registrar recepción' }))
    expect(registrarRecepcion).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog')).toHaveTextContent('faltaban 100')

    await user.click(screen.getByRole('button', { name: 'Sí, registrar' }))
    await vi.waitFor(() => expect(onTerminar).toHaveBeenCalled())
    expect(registrarRecepcion).toHaveBeenCalledWith(
      'c1',
      [{ material_id: 'm1', cantidad: 120 }],
      true,
    )
  })

  it('RNF-02: la vista del Trabajador no muestra precios', () => {
    renderForm()
    expect(document.body.textContent).not.toMatch(/S\/|precio/i)
  })
})
