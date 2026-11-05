import { useState } from 'react'
import { useSesion } from '@/features/auth'
import { UsuarioDrawer } from '@/features/usuarios/components/UsuarioDrawer'
import { UsuariosTable } from '@/features/usuarios/components/UsuariosTable'
import { useUsuarios } from '@/features/usuarios/hooks/useUsuarios'
import type { Usuario } from '@/features/usuarios/types/usuario.types'
import { Card, PageHeader, Tabs } from '@/shared/ui'

type Pestana = 'todos' | 'pendientes'

export function UsuariosPage() {
  const { perfil } = useSesion()
  const usuarios = useUsuarios()
  const [pestana, setPestana] = useState<Pestana>('todos')
  const [seleccionado, setSeleccionado] = useState<Usuario | null>(null)

  const pendientes = usuarios.data?.filter((u) => !u.activo)
  const filas = pestana === 'todos' ? usuarios.data : pendientes

  return (
    <>
      <PageHeader title="Usuarios" subtitle="Aprueba registros y asigna roles" />
      <div className="mb-4">
        <Tabs
          etiqueta="Filtrar usuarios"
          activa={pestana}
          onCambiar={setPestana}
          tabs={[
            { id: 'todos', label: 'Todos', contador: usuarios.data?.length },
            { id: 'pendientes', label: 'Pendientes de aprobación', contador: pendientes?.length },
          ]}
        />
      </div>
      <Card className="p-2 md:p-4">
        <UsuariosTable
          usuarios={filas}
          cargando={usuarios.isPending}
          error={usuarios.error?.message ?? null}
          onReintentar={() => usuarios.refetch()}
          onEditar={setSeleccionado}
          textoVacio={
            pestana === 'pendientes'
              ? 'No hay cuentas pendientes de aprobación'
              : 'Aún no hay usuarios'
          }
        />
      </Card>
      <UsuarioDrawer
        usuario={seleccionado}
        esUnoMismo={seleccionado?.id === perfil?.id}
        onCerrar={() => setSeleccionado(null)}
      />
    </>
  )
}
