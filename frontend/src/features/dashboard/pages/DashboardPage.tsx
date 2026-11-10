import { DashboardAdminVista } from '@/features/dashboard/components/DashboardAdminVista'
import { DashboardTrabajadorVista } from '@/features/dashboard/components/DashboardTrabajadorVista'
import { useDashboard } from '@/features/dashboard/hooks/useDashboard'
import { Button, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-19: el dashboard de cada rol con datos reales (GET /dashboard). */
export function DashboardPage() {
  const { data, isPending, isError, error, refetch } = useDashboard()
  const esAdmin = data?.rol === 'ADMINISTRADOR'

  return (
    <>
      <PageHeader
        title="Inicio"
        subtitle={esAdmin ? 'Resumen del negocio' : 'Tus tareas del día'}
      />
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy>
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-40 rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-danger-text">{error.message}</p>
          <Button variant="secondary" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : data.rol === 'ADMINISTRADOR' ? (
        <DashboardAdminVista datos={data} />
      ) : (
        <DashboardTrabajadorVista datos={data} />
      )}
    </>
  )
}
