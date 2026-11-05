import { Hourglass } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '@/shared/ui'

/** Marcador de posición de un módulo que se construye en una fase posterior. */
export function ProximamentePage({ titulo, fase }: { titulo: string; fase: number }) {
  return (
    <>
      <PageHeader title={titulo} />
      <Card>
        <EmptyState
          icon={<Hourglass size={22} aria-hidden />}
          title={`Disponible en la fase ${fase}`}
          description="Este módulo todavía no está construido. Aparecerá aquí cuando llegue su fase."
        />
      </Card>
    </>
  )
}
