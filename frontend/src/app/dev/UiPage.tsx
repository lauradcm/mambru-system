import { Inbox } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Skeleton,
  Spinner,
} from '@/shared/ui'

// Catálogo temporal de shared/ui (tarea 0.4). Se borra en la fase 1.
export function UiPage() {
  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8">
      <PageHeader
        title="Componentes base"
        subtitle="Vista temporal de shared/ui"
        actions={<Badge tone="info">Fase 0</Badge>}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Button">
          <div className="flex flex-wrap gap-2">
            <Button>Primario</Button>
            <Button variant="secondary">Secundario</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Eliminar</Button>
            <Button size="lg" loading>
              Guardando
            </Button>
            <Button disabled>Deshabilitado</Button>
          </div>
        </Card>
        <Card title="Field e Input">
          <div className="flex flex-col gap-4">
            <Field label="Correo electrónico" htmlFor="ui-correo" hint="Usa tu correo de trabajo">
              <Input id="ui-correo" type="email" placeholder="nombre@miklam.pe" />
            </Field>
            <Field label="Cantidad" htmlFor="ui-cantidad" error="Debe ser mayor que cero">
              <Input id="ui-cantidad" invalid defaultValue="0" />
            </Field>
          </div>
        </Card>
        <Card title="Badge">
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Entregado</Badge>
            <Badge tone="warning">Requiere producción</Badge>
            <Badge tone="info">En alistamiento</Badge>
            <Badge tone="danger">Cancelado</Badge>
            <Badge>Borrador</Badge>
          </div>
        </Card>
        <Card title="Carga" tint>
          <div className="flex flex-col gap-3">
            <Spinner className="text-primary" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </Card>
        <Card className="md:col-span-2">
          <EmptyState
            icon={<Inbox size={20} />}
            title="Aún no hay pedidos"
            description="Cuando registres un pedido aparecerá aquí."
            action={<Button variant="secondary">Nuevo pedido</Button>}
          />
        </Card>
      </div>
    </main>
  )
}
