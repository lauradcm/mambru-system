import logo from '@/assets/logo-mambru.png'
import { type Estado, EstadoServicio } from '@/features/sistema/components/EstadoServicio'
import { useHealth } from '@/features/sistema/hooks/useHealth'
import { useVersionDb } from '@/features/sistema/hooks/useVersionDb'
import { Card, PageHeader } from '@/shared/ui'

// Prueba de humo de la fase 0 (tarea 0.8). La fase 1 la reemplaza por el login y el dashboard.
export function InicioPage() {
  const health = useHealth()
  const version = useVersionDb()

  const estadoApi: Estado = health.isPending
    ? { tipo: 'cargando' }
    : health.isError
      ? { tipo: 'error', mensaje: health.error.message, reintentar: () => health.refetch() }
      : { tipo: 'ok', valor: health.data.ok ? 'En línea' : 'Con fallas' }

  const estadoDb: Estado = !version.configurado
    ? { tipo: 'pendiente', mensaje: 'Supabase no configurado' }
    : version.isPending
      ? { tipo: 'cargando' }
      : version.isError
        ? { tipo: 'error', mensaje: version.error.message, reintentar: () => version.refetch() }
        : { tipo: 'ok', valor: version.data }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 p-4 md:p-8">
      <img src={logo} alt="Mambrú" className="mx-auto w-30" />
      <Card>
        <PageHeader title="ERP MIKLAM" subtitle="Prueba de humo de la fase 0" />
        <EstadoServicio nombre="API (FastAPI)" estado={estadoApi} />
        <EstadoServicio nombre="Base de datos (Supabase)" estado={estadoDb} />
      </Card>
    </main>
  )
}
