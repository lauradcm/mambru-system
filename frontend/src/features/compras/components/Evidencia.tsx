import { FileText, Paperclip } from 'lucide-react'
import { useState } from 'react'
import { useUrlEvidencia } from '@/features/compras/hooks/useCotizaciones'
import { Button, Modal, Skeleton } from '@/shared/ui'

interface EvidenciaProps {
  path: string | null
  titulo: string
}

/** Botón "Ver evidencia" que abre la imagen (o el PDF) con una URL firmada del bucket privado. */
export function Evidencia({ path, titulo }: EvidenciaProps) {
  const [abierto, setAbierto] = useState(false)
  const url = useUrlEvidencia(path, abierto)
  if (!path) return <span className="text-[13px] text-muted">Sin evidencia</span>
  const esPdf = path.endsWith('.pdf')

  return (
    <>
      <Button variant="ghost" onClick={() => setAbierto(true)}>
        <Paperclip size={16} aria-hidden /> Ver evidencia
      </Button>
      <Modal abierto={abierto} onCerrar={() => setAbierto(false)} titulo={titulo}>
        {url.isPending ? (
          <Skeleton className="h-64 w-full" />
        ) : url.isError ? (
          <p role="alert" className="text-danger-text">
            {url.error.message}
          </p>
        ) : esPdf ? (
          <a
            href={url.data}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-control px-4 font-semibold text-info-text hover:bg-bg"
          >
            <FileText size={18} aria-hidden /> Abrir PDF
          </a>
        ) : (
          <img
            src={url.data}
            alt={titulo}
            className="max-h-[70dvh] w-full rounded-control object-contain"
          />
        )}
      </Modal>
    </>
  )
}
