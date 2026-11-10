import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FileDrop } from './FileDrop'

const validar = (f: File) => (f.name.endsWith('.csv') ? null : 'El archivo debe ser .csv.')

describe('FileDrop', () => {
  it('acepta un archivo elegido con el selector', async () => {
    const onArchivo = vi.fn()
    render(<FileDrop acepta=".csv" ayuda="CSV" validar={validar} onArchivo={onArchivo} />)
    const archivo = new File(['a'], 'ventas.csv')
    await userEvent.upload(screen.getByLabelText(/Arrastra el archivo/), archivo)
    expect(onArchivo).toHaveBeenCalledWith(archivo)
  })

  it('al soltar un archivo inválido muestra el motivo y no lo entrega', () => {
    const onArchivo = vi.fn()
    render(<FileDrop acepta=".csv" ayuda="CSV" validar={validar} onArchivo={onArchivo} />)
    const zona = screen.getByText(/Arrastra el archivo/).closest('label') as HTMLElement
    fireEvent.drop(zona, { dataTransfer: { files: [new File(['a'], 'foto.png')] } })
    expect(screen.getByRole('alert')).toHaveTextContent('El archivo debe ser .csv.')
    expect(onArchivo).not.toHaveBeenCalled()
  })
})
