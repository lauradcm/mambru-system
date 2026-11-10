import { FileSpreadsheet, FileText } from 'lucide-react'
import { useExportar } from '@/features/reportes/hooks/useReportes'
import type { FiltrosReporte, TipoReporte } from '@/features/reportes/types/reportes.types'
import { Button } from '@/shared/ui'

interface Props {
  tipo: TipoReporte
  filtros: FiltrosReporte
  deshabilitado: boolean
}

/** CUS-32: el mismo reporte en Excel o PDF, con la marca. */
export function ExportarBotones({ tipo, filtros, deshabilitado }: Props) {
  const exportar = useExportar(tipo, filtros)
  const formato = exportar.isPending ? exportar.variables : undefined
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        onClick={() => exportar.mutate('xlsx')}
        loading={formato === 'xlsx'}
        disabled={deshabilitado || exportar.isPending}
      >
        <FileSpreadsheet size={18} aria-hidden /> Excel
      </Button>
      <Button
        variant="secondary"
        onClick={() => exportar.mutate('pdf')}
        loading={formato === 'pdf'}
        disabled={deshabilitado || exportar.isPending}
      >
        <FileText size={18} aria-hidden /> PDF
      </Button>
    </div>
  )
}
