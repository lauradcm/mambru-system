import { ArrowLeft, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ComprobanteDocumento } from '@/features/pedidos/components/ComprobanteDocumento'
import { useComprobante } from '@/features/pedidos/hooks/useVentas'
import { SECCIONES } from '@/shared/config/navigation'
import { Button, Skeleton } from '@/shared/ui'

/** Vista imprimible del comprobante: al imprimir solo queda el documento (print:hidden). */
export function ComprobantePage() {
  const { id = '', pagoId = '' } = useParams()
  const comprobante = useComprobante(id, pagoId)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap justify-between gap-2 print:hidden">
        <Link
          to={`${SECCIONES.pedidos.path}/${id}`}
          className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold hover:bg-surface"
        >
          <ArrowLeft size={18} aria-hidden /> Volver al pedido
        </Link>
        <Button size="lg" onClick={() => window.print()} disabled={!comprobante.data}>
          <Printer size={18} aria-hidden /> Imprimir
        </Button>
      </div>
      {comprobante.isPending ? (
        <Skeleton className="mx-auto h-96 w-full max-w-xl" />
      ) : comprobante.isError ? (
        <p role="alert" className="text-danger-text">
          {comprobante.error.message}
        </p>
      ) : (
        <ComprobanteDocumento c={comprobante.data} />
      )}
    </div>
  )
}
