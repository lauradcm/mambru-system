import { useState } from 'react'
import { DemandaPanel } from '@/features/reportes/components/DemandaPanel'
import { ImportarHistorico } from '@/features/reportes/components/ImportarHistorico'
import { ReportesVista } from '@/features/reportes/components/ReportesVista'
import { PageHeader, Tabs } from '@/shared/ui'

type Pestana = 'reportes' | 'demanda' | 'importar'

const PESTANAS: { id: Pestana; label: string }[] = [
  { id: 'reportes', label: 'Reportes' },
  { id: 'demanda', label: 'Demanda' },
  { id: 'importar', label: 'Importar histórico' },
]

/** RF-30 a RF-33: reportes, estimación de demanda e importación del histórico (Administrador). */
export function ReportesPage() {
  const [pestana, setPestana] = useState<Pestana>('reportes')
  return (
    <>
      <PageHeader title="Reportes" subtitle="Ventas, producción, inventario, mermas y demanda" />
      <div className="mb-6">
        <Tabs
          tabs={PESTANAS}
          activa={pestana}
          onCambiar={setPestana}
          etiqueta="Secciones de reportes"
        />
      </div>
      <div role="tabpanel" aria-label={PESTANAS.find((p) => p.id === pestana)?.label}>
        {pestana === 'reportes' && <ReportesVista />}
        {pestana === 'demanda' && <DemandaPanel />}
        {pestana === 'importar' && <ImportarHistorico />}
      </div>
    </>
  )
}
