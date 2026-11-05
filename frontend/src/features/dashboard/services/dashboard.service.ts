import type { Indicador } from '@/features/dashboard/types/dashboard.types'

/**
 * DATOS DE EJEMPLO (fase 1). En la fase 7 se reemplaza por `api.get('/dashboard')`
 * (docs/04-api-contracts.md); la página no cambia.
 */
const EJEMPLO: Indicador[] = [
  {
    id: 'pedidos',
    titulo: 'Pedidos del día',
    valor: 24,
    formato: 'numero',
    variacion: 12.5,
    subirEsBueno: true,
    serie: [14, 18, 15, 20, 17, 22, 19, 21, 18, 23, 21, 24],
  },
  {
    id: 'ventas',
    titulo: 'Ventas del día',
    valor: 3250.5,
    formato: 'soles',
    variacion: 8.2,
    subirEsBueno: true,
    serie: [2100, 2600, 2400, 2900, 2500, 3100, 2800, 3000, 2700, 3200, 3000, 3250],
  },
  {
    id: 'comandas',
    titulo: 'Comandas pendientes',
    valor: 7,
    formato: 'numero',
    variacion: -3.1,
    subirEsBueno: false,
    serie: [9, 8, 10, 7, 9, 8, 6, 8, 7, 9, 8, 7],
  },
  {
    id: 'stock',
    titulo: 'Materiales con stock bajo',
    valor: 3,
    formato: 'numero',
    variacion: 50,
    subirEsBueno: false,
    serie: [1, 1, 2, 1, 2, 2, 1, 2, 2, 3, 2, 3],
  },
]

export async function obtenerIndicadores(): Promise<{
  indicadores: Indicador[]
  esEjemplo: boolean
}> {
  return { indicadores: EJEMPLO, esEjemplo: true }
}
