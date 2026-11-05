import { ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button, Card, EmptyState } from '@/shared/ui'

/** BR-004: el rol no permite ver la sección pedida. */
export function AccesoRestringidoPage() {
  const navigate = useNavigate()
  return (
    <Card>
      <EmptyState
        icon={<ShieldAlert size={22} aria-hidden />}
        title="Acceso restringido"
        description="Tu rol no tiene permiso para ver esta sección. Si crees que es un error, habla con un Administrador."
        action={<Button onClick={() => navigate('/', { replace: true })}>Ir al inicio</Button>}
      />
    </Card>
  )
}
