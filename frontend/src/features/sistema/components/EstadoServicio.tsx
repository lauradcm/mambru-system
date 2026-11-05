import { Badge, Button, Skeleton } from '@/shared/ui'

export type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'ok'; valor: string }
  | { tipo: 'error'; mensaje: string; reintentar: () => void }
  | { tipo: 'pendiente'; mensaje: string }

interface EstadoServicioProps {
  nombre: string
  estado: Estado
}

/** Una fila de la prueba de humo: nombre del servicio y su estado. */
export function EstadoServicio({ nombre, estado }: EstadoServicioProps) {
  return (
    <div className="flex min-h-13 flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-b-0">
      <span className="font-medium">{nombre}</span>
      {estado.tipo === 'cargando' && <Skeleton className="h-6 w-32" />}
      {estado.tipo === 'ok' && <Badge tone="success">{estado.valor}</Badge>}
      {estado.tipo === 'pendiente' && <Badge tone="warning">{estado.mensaje}</Badge>}
      {estado.tipo === 'error' && (
        <span className="flex items-center gap-2">
          <Badge tone="danger">{estado.mensaje}</Badge>
          <Button variant="ghost" onClick={estado.reintentar}>
            Reintentar
          </Button>
        </span>
      )}
    </div>
  )
}
