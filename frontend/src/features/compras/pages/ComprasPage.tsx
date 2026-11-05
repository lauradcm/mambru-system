import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ComprasNav } from '@/features/compras/components/ComprasNav'
import { ComprasTable } from '@/features/compras/components/ComprasTable'
import { FiltrosCompras } from '@/features/compras/components/FiltrosCompras'
import { RegistrarCompraModal } from '@/features/compras/components/RegistrarCompraModal'
import { useCompras } from '@/features/compras/hooks/useCompras'
import { ESTADO_COMPRA } from '@/features/compras/lib/estado'
import type {
  EstadoCompra,
  FiltrosCompras as Filtros,
} from '@/features/compras/types/compras.types'
import { Button, Card, PageHeader } from '@/shared/ui'

function leerFiltros(params: URLSearchParams): Filtros {
  const estado = params.get('estado')
  return {
    estado: estado && estado in ESTADO_COMPRA ? (estado as EstadoCompra) : undefined,
    desde: params.get('desde') ?? undefined,
    hasta: params.get('hasta') ?? undefined,
  }
}

/** CUS-07: compras del Administrador con filtros por estado y fecha; "Registrar compra". */
export function ComprasPage() {
  const [params, setParams] = useSearchParams()
  const [registrando, setRegistrando] = useState(false)
  const filtros = leerFiltros(params)
  const compras = useCompras(filtros)
  const hayFiltros = Boolean(filtros.estado || filtros.desde || filtros.hasta)
  const cambiar = (f: Filtros) =>
    setParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v)), { replace: true })

  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Compras a proveedores y su recepción"
        actions={
          <Button size="lg" onClick={() => setRegistrando(true)}>
            <Plus size={18} aria-hidden /> Registrar compra
          </Button>
        }
      />
      <ComprasNav />
      <Card className="flex flex-col gap-4 p-4">
        <FiltrosCompras filtros={filtros} onCambiar={cambiar} />
        <ComprasTable
          compras={compras.data}
          cargando={compras.isPending}
          error={compras.error?.message ?? null}
          onReintentar={() => compras.refetch()}
          vacio={
            hayFiltros
              ? {
                  titulo: 'Sin resultados',
                  descripcion: 'Ninguna compra coincide con los filtros.',
                }
              : {
                  titulo: 'Aún no hay compras',
                  descripcion: 'Registra la primera con "Registrar compra".',
                }
          }
        />
      </Card>
      <RegistrarCompraModal abierto={registrando} onCerrar={() => setRegistrando(false)} />
    </>
  )
}
