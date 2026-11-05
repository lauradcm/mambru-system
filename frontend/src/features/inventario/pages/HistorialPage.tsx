import { ArrowLeft } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { FiltrosHistorial } from '@/features/inventario/components/FiltrosHistorial'
import { MovimientosTable } from '@/features/inventario/components/MovimientosTable'
import { useMovimientos } from '@/features/inventario/hooks/useMovimientos'
import { TAMANO_PAGINA } from '@/features/inventario/services/movimientos.service'
import type { FiltrosMovimientos, TipoItem } from '@/features/inventario/types/inventario.types'
import { Card, PageHeader, Paginacion } from '@/shared/ui'

const TIPOS: readonly string[] = ['MATERIAL', 'PRODUCTO']

/** Los filtros viven en la URL: se pueden compartir y sobreviven a recargar. */
function leerFiltros(params: URLSearchParams): FiltrosMovimientos {
  const tipo = params.get('tipo') ?? ''
  const tipoItem = TIPOS.includes(tipo) ? (tipo as TipoItem) : undefined
  return {
    tipoItem,
    itemId: (tipoItem && params.get('item')) || undefined,
    desde: params.get('desde') || undefined,
    hasta: params.get('hasta') || undefined,
    pagina: Math.max(0, Number(params.get('pagina')) || 0),
  }
}

function escribirFiltros(f: FiltrosMovimientos): Record<string, string> {
  const entradas = {
    tipo: f.tipoItem,
    item: f.itemId,
    desde: f.desde,
    hasta: f.hasta,
    pagina: f.pagina ? String(f.pagina) : undefined,
  }
  return Object.fromEntries(Object.entries(entradas).filter(([, v]) => v)) as Record<string, string>
}

/** CUS-13: historial de movimientos, solo lectura. */
export function HistorialPage() {
  const [params, setParams] = useSearchParams()
  const filtros = leerFiltros(params)
  const errorFechas =
    filtros.desde && filtros.hasta && filtros.desde > filtros.hasta
      ? '"Desde" no puede ser posterior a "Hasta".'
      : undefined
  const movimientos = useMovimientos(errorFechas ? { pagina: 0 } : filtros)
  const { pagina, ...sinPagina } = filtros

  return (
    <>
      <Link
        to="/inventario"
        className="mb-2 inline-flex h-12 items-center gap-2 text-muted hover:text-text"
      >
        <ArrowLeft size={18} aria-hidden /> Inventario
      </Link>
      <PageHeader
        title="Historial de movimientos"
        subtitle="Entradas, salidas y ajustes. Los movimientos no se editan ni se borran."
      />
      <Card className="mb-4">
        <FiltrosHistorial
          filtros={sinPagina}
          errorFechas={errorFechas}
          onCambiar={(f) => setParams(escribirFiltros({ ...f, pagina: 0 }), { replace: true })}
        />
      </Card>
      <Card className="p-2 md:p-4">
        <MovimientosTable
          movimientos={errorFechas ? [] : movimientos.data?.filas}
          cargando={movimientos.isPending}
          error={movimientos.error?.message ?? null}
          onReintentar={() => movimientos.refetch()}
          hayFiltros={Object.values(sinPagina).some(Boolean)}
        />
        <Paginacion
          pagina={pagina}
          tamano={TAMANO_PAGINA}
          total={errorFechas ? 0 : (movimientos.data?.total ?? 0)}
          onCambiar={(p) => setParams(escribirFiltros({ ...filtros, pagina: p }))}
        />
      </Card>
    </>
  )
}
