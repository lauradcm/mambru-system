import { describe, expect, it } from 'vitest'
import type { ComandaTablero } from '@/features/comandas/types/comandas.types'
import { accionDe, etiquetaPrioridad, ordenar } from './tablero'

const comanda = (
  id: string,
  prioridad: number,
  tipo: 'INMEDIATA' | 'PROGRAMADA',
  fecha: string | null,
  creado = '2026-11-01',
) =>
  ({
    id,
    estado: 'PENDIENTE',
    prioridad,
    actualizado_en: '',
    pedido: {
      id,
      codigo: id,
      tipo_entrega: tipo,
      fecha_entrega: fecha,
      creado_en: creado,
      cliente: null,
      items: [],
    },
  }) satisfies ComandaTablero

describe('tablero de comandas', () => {
  it.each([
    ['PENDIENTE', 'Empezar alistamiento'],
    ['EN_ALISTAMIENTO', 'Marcar como lista'],
    ['LISTA', 'Registrar entrega'],
  ] as const)('%s → botón "%s"', (estado, texto) => {
    expect(accionDe(estado)?.texto).toBe(texto)
  })

  it.each(['REQUIERE_PRODUCCION', 'ENTREGADA'] as const)('%s no tiene acción directa', (estado) => {
    expect(accionDe(estado)).toBeNull()
  })

  it('BR-023: etiqueta de prioridad', () => {
    const hoy = '2026-11-05' // jueves
    expect(etiquetaPrioridad(comanda('a', 0, 'INMEDIATA', null), hoy)).toBe('Hoy')
    expect(etiquetaPrioridad(comanda('b', 20261106, 'PROGRAMADA', '2026-11-06'), hoy)).toBe(
      'Mañana',
    )
    expect(etiquetaPrioridad(comanda('c', 20261107, 'PROGRAMADA', '2026-11-07'), hoy)).toBe('Sáb 7')
    expect(etiquetaPrioridad(comanda('d', 20261102, 'PROGRAMADA', '2026-11-02'), hoy)).toBe(
      'Atrasada · Lun 2',
    )
  })

  it('BR-023: inmediatas primero; a igual prioridad, el pedido más antiguo', () => {
    const lista = [
      comanda('prog', 20261106, 'PROGRAMADA', '2026-11-06'),
      comanda('inm-nueva', 0, 'INMEDIATA', null, '2026-11-03'),
      comanda('inm-vieja', 0, 'INMEDIATA', null, '2026-11-02'),
    ]
    expect(ordenar(lista).map((c) => c.id)).toEqual(['inm-vieja', 'inm-nueva', 'prog'])
  })
})
