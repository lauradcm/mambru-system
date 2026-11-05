import { Target } from 'lucide-react'
import { useState } from 'react'
import { AvanceChart } from '@/features/produccion/components/AvanceChart'
import { AvanceLista } from '@/features/produccion/components/AvanceLista'
import { useAvance } from '@/features/produccion/hooks/useProduccion'
import { PERIODO } from '@/features/produccion/lib/etiquetas'
import type { Periodo } from '@/features/produccion/types/produccion.types'
import { Button, Card, EmptyState, Skeleton, Tabs } from '@/shared/ui'

/** Solo el Administrador: avance frente a la meta con selector de periodo. */
export function AvanceCard({ onMetas }: { onMetas: () => void }) {
  const [periodo, setPeriodo] = useState<Periodo>('MENSUAL')
  const avance = useAvance(periodo, true)

  return (
    <Card tint className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Avance frente a la meta</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            etiqueta="Periodo"
            activa={periodo}
            onCambiar={setPeriodo}
            tabs={(Object.keys(PERIODO) as Periodo[]).map((p) => ({ id: p, label: PERIODO[p] }))}
          />
          <Button variant="secondary" onClick={onMetas}>
            <Target size={16} aria-hidden /> Metas
          </Button>
        </div>
      </div>
      {avance.isPending ? (
        <Skeleton className="h-72 w-full" />
      ) : avance.isError ? (
        <p role="alert" className="text-danger-text">
          {avance.error.message}
        </p>
      ) : avance.data.length === 0 ? (
        <EmptyState icon={<Target size={20} />} title="Sin metas ni producción en este periodo" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AvanceChart datos={avance.data} />
          </div>
          <div className="lg:col-span-4">
            <AvanceLista datos={avance.data} />
          </div>
        </div>
      )}
    </Card>
  )
}
