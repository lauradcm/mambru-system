import { Badge } from '@/shared/ui'

export function EstadoUsuario({ activo }: { activo: boolean }) {
  return activo ? (
    <Badge tone="success">Activo</Badge>
  ) : (
    <Badge tone="warning">Pendiente de aprobación</Badge>
  )
}
