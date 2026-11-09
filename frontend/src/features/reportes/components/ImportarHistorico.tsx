import { CircleCheck, Download } from 'lucide-react'
import { FilasInvalidas } from '@/features/reportes/components/FilasInvalidas'
import { useImportarVentas, usePlantilla } from '@/features/reportes/hooks/useReportes'
import { filasInvalidas } from '@/features/reportes/lib/importacion'
import { formatFecha, formatSoles } from '@/shared/lib/format'
import { Button, Card, FileDrop, Spinner } from '@/shared/ui'

const MAX_MB = 5

function validar(archivo: File): string | null {
  if (!/\.(xlsx|csv)$/i.test(archivo.name)) return 'El archivo debe ser .xlsx o .csv.'
  if (archivo.size > MAX_MB * 1024 * 1024) return `El archivo pesa más de ${MAX_MB} MB.`
  return null
}

/** CUS-31, BR-030: importar el histórico de ventas; todo o nada. */
export function ImportarHistorico() {
  const importar = useImportarVentas()
  const plantilla = usePlantilla()
  const invalidas = filasInvalidas(importar.error)

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="flex flex-col gap-4 lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Importar histórico de ventas</h2>
            <p className="text-[13px] text-muted">
              Si una fila tiene un error, no se importa nada y verás qué corregir.
            </p>
          </div>
          <Button variant="ghost" onClick={() => plantilla.mutate()} loading={plantilla.isPending}>
            <Download size={18} aria-hidden /> Descargar plantilla
          </Button>
        </div>
        <FileDrop
          acepta=".xlsx,.csv"
          ayuda={`Excel (.xlsx) o CSV, hasta ${MAX_MB} MB.`}
          validar={validar}
          onArchivo={(archivo) => importar.mutate(archivo)}
          deshabilitado={importar.isPending}
        />
        {importar.isPending && (
          <p className="flex items-center gap-2 text-[15px]" role="status">
            <Spinner /> Validando e importando…
          </p>
        )}
        {importar.isSuccess && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-card bg-success-soft p-4 text-success-text"
          >
            <CircleCheck size={20} aria-hidden className="mt-0.5 shrink-0" />
            <span>
              Se importaron <strong>{importar.data.importadas.toLocaleString('es-PE')}</strong>{' '}
              ventas por {formatSoles(importar.data.total)}, del {formatFecha(importar.data.desde)}{' '}
              al {formatFecha(importar.data.hasta)}.
            </span>
          </p>
        )}
        {invalidas && <FilasInvalidas filas={invalidas.filas} total={invalidas.total} />}
        {importar.isError && !invalidas && (
          <p role="alert" className="text-danger-text">
            {importar.error.message}
          </p>
        )}
      </Card>
      <Card className="flex flex-col gap-3 lg:col-span-4" title="Columnas del archivo">
        <dl className="flex flex-col gap-2 text-[15px]">
          {[
            ['fecha', 'aaaa-mm-dd o dd/mm/aaaa; no futura'],
            ['codigo_producto', 'Código del producto, como en Inventario'],
            ['cantidad', 'Unidades vendidas, mayor a 0'],
            ['precio_unitario', 'Precio por unidad en soles'],
            ['cliente', 'Opcional: celular o nombre exacto'],
          ].map(([columna, ayuda]) => (
            <div key={columna}>
              <dt className="font-mono text-[13px] font-semibold">{columna}</dt>
              <dd className="text-[13px] text-muted">{ayuda}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  )
}
