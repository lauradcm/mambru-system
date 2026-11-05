import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useSesion } from '@/features/auth'
import { AvanceCard } from '@/features/produccion/components/AvanceCard'
import { FiltrosLotes } from '@/features/produccion/components/FiltrosLotes'
import { LotesTable } from '@/features/produccion/components/LotesTable'
import { MetasDrawer } from '@/features/produccion/components/MetasDrawer'
import { ResumenProduccion } from '@/features/produccion/components/ResumenProduccion'
import { useLotes } from '@/features/produccion/hooks/useProduccion'
import { ESTADO_LOTE, ORIGEN_LOTE } from '@/features/produccion/lib/etiquetas'
import type {
  EstadoLote,
  FiltrosLotes as Filtros,
  OrigenLote,
} from '@/features/produccion/types/produccion.types'
import { SECCIONES } from '@/shared/config/navigation'
import { Button, Card, PageHeader } from '@/shared/ui'

function leerFiltros(params: URLSearchParams): Filtros {
  const estado = params.get('estado') ?? ''
  const origen = params.get('origen') ?? ''
  return {
    estado: estado in ESTADO_LOTE ? (estado as EstadoLote) : undefined,
    origen: origen in ORIGEN_LOTE ? (origen as OrigenLote) : undefined,
  }
}

/** CUS-14 a CUS-19: resumen, lotes y (Administrador) avance frente a la meta y metas. */
export function ProduccionPage() {
  const { perfil } = useSesion()
  const esAdmin = perfil?.rol === 'ADMINISTRADOR'
  const [params, setParams] = useSearchParams()
  const [metas, setMetas] = useState(false)
  const navigate = useNavigate()
  const filtros = leerFiltros(params)
  const lotes = useLotes(filtros)
  const cambiar = (f: Filtros) =>
    setParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v)), { replace: true })

  return (
    <>
      <PageHeader
        title="Producción"
        subtitle="Lotes, consumo de materiales y avance"
        actions={
          <Button size="lg" onClick={() => navigate(`${SECCIONES.produccion.path}/nuevo`)}>
            <Plus size={18} aria-hidden /> Nuevo lote
          </Button>
        }
      />
      <div className="flex flex-col gap-4">
        <ResumenProduccion />
        {esAdmin && <AvanceCard onMetas={() => setMetas(true)} />}
        <Card className="flex flex-col gap-4 p-4">
          <h2 className="text-base font-semibold">Lotes</h2>
          <FiltrosLotes filtros={filtros} onCambiar={cambiar} />
          <LotesTable
            lotes={lotes.data}
            cargando={lotes.isPending}
            error={lotes.error?.message ?? null}
            onReintentar={() => lotes.refetch()}
            vacio={
              filtros.estado || filtros.origen
                ? 'Ningún lote coincide con los filtros'
                : 'Aún no hay lotes'
            }
          />
        </Card>
      </div>
      {esAdmin && <MetasDrawer abierto={metas} onCerrar={() => setMetas(false)} />}
    </>
  )
}
