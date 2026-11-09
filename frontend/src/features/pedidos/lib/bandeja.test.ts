import { describe, expect, it } from 'vitest'
import type { PedidoResumen } from '@/features/pedidos/types/pedidos.types'
import { enPestana, PESTANAS } from './bandeja'

const pedido = (estado: PedidoResumen['estado'], origen: PedidoResumen['origen']) =>
  ({ estado, origen }) as PedidoResumen

describe('bandeja de borradores', () => {
  it('un borrador de WhatsApp aparece solo en su bandeja', () => {
    const p = pedido('BORRADOR', 'WHATSAPP')
    expect(PESTANAS.filter((t) => enPestana(p, t))).toEqual(['WHATSAPP'])
  })

  it('un borrador manual va a Borradores y un confirmado de WhatsApp a Confirmados', () => {
    expect(PESTANAS.filter((t) => enPestana(pedido('BORRADOR', 'MANUAL'), t))).toEqual(['BORRADOR'])
    expect(PESTANAS.filter((t) => enPestana(pedido('CONFIRMADO', 'WHATSAPP'), t))).toEqual([
      'CONFIRMADO',
    ])
  })
})
