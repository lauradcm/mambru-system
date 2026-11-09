import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { obtenerDashboard } from '@/features/dashboard/services/dashboard.service'
import type { Dashboard } from '@/features/dashboard/types/dashboard.types'
import { DashboardPage } from './DashboardPage'

vi.mock('@/features/dashboard/services/dashboard.service', () => ({ obtenerDashboard: vi.fn() }))
vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useReducedMotion: () => true, // el conteo muestra el valor final de inmediato
}))
// Recharts necesita medir el contenedor; jsdom no tiene ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function mostrar(datos: Dashboard) {
  vi.mocked(obtenerDashboard).mockResolvedValue(datos)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('DashboardPage', () => {
  it('Administrador: KPI, ingresos, producción, pedidos recientes y alertas', async () => {
    mostrar({
      rol: 'ADMINISTRADOR',
      indicadores: [
        {
          id: 'ventas_mes',
          titulo: 'Ventas del mes',
          valor: 1250,
          formato: 'soles',
          variacion: 10,
          sube_es_bueno: true,
          serie: [],
        },
        {
          id: 'pedidos_hoy',
          titulo: 'Pedidos de hoy',
          valor: 4,
          formato: 'numero',
          variacion: null,
          sube_es_bueno: true,
          serie: [],
        },
      ],
      ingresos_mensuales: [{ mes: '2026-11', total: 1250 }],
      produccion_vs_meta: [
        { producto_id: 'p', nombre: 'Caja kraft', producido: 50, meta: 200, porcentaje: 25 },
      ],
      pedidos_recientes: [
        {
          id: 'x',
          codigo: 'PED-000001',
          cliente: 'Bodega Lucho',
          total: 80,
          estado: 'CONFIRMADO',
          origen: 'MANUAL',
          creado_en: '2026-11-09T15:00:00Z',
        },
      ],
      alertas: [
        {
          id: 'a',
          tipo: 'STOCK_MINIMO',
          mensaje: 'Cinta bajo su mínimo',
          creado_en: '2026-11-09T15:00:00Z',
        },
      ],
    })
    expect(await screen.findByText('Ventas del mes')).toBeInTheDocument()
    expect(screen.getAllByText('S/ 1,250.00').length).toBeGreaterThan(0)
    expect(screen.getByText('Ingresos mensuales')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /Caja kraft/ })).toHaveAttribute(
      'aria-valuenow',
      '25',
    )
    expect(screen.getAllByText('PED-000001').length).toBeGreaterThan(0)
    expect(screen.getByText('Cinta bajo su mínimo')).toBeInTheDocument()
  })

  it('Trabajador: tareas y entregas de hoy, sin montos (BR-004)', async () => {
    mostrar({
      rol: 'TRABAJADOR',
      tareas: [{ id: 'por_alistar', titulo: 'Comandas por alistar', cantidad: 3 }],
      entregas_hoy: [
        {
          pedido_id: 'x',
          codigo: 'PED-000002',
          cliente: null,
          tipo_entrega: 'INMEDIATA',
          fecha_entrega: null,
          estado_comanda: 'LISTA',
        },
      ],
    })
    expect(await screen.findByText('Comandas por alistar')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('PED-000002')).toBeInTheDocument()
    expect(screen.getByText('Lista')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/S\//)
  })
})
