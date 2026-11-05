import { EstadoUsuario } from '@/features/usuarios/components/EstadoUsuario'
import type { Usuario } from '@/features/usuarios/types/usuario.types'
import { ETIQUETA_ROL } from '@/shared/config/roles'
import { formatFecha } from '@/shared/lib/format'
import { Button, type Columna, DataTable, EmptyState } from '@/shared/ui'

interface UsuariosTableProps {
  usuarios: Usuario[] | undefined
  cargando: boolean
  error: string | null
  onReintentar: () => void
  onEditar: (usuario: Usuario) => void
  textoVacio: string
}

export function UsuariosTable({
  usuarios,
  cargando,
  error,
  onReintentar,
  onEditar,
  textoVacio,
}: UsuariosTableProps) {
  const columnas: Columna<Usuario>[] = [
    {
      id: 'nombre',
      encabezado: 'Nombre',
      celda: (u) => <span className="font-medium">{u.nombre}</span>,
    },
    { id: 'correo', encabezado: 'Correo', celda: (u) => u.correo, className: 'text-muted' },
    { id: 'rol', encabezado: 'Rol', celda: (u) => ETIQUETA_ROL[u.rol] },
    { id: 'estado', encabezado: 'Estado', celda: (u) => <EstadoUsuario activo={u.activo} /> },
    {
      id: 'registro',
      encabezado: 'Registro',
      celda: (u) => formatFecha(u.creado_en),
      className: 'text-muted',
    },
    {
      id: 'acciones',
      encabezado: 'Acciones',
      className: 'text-right',
      celda: (u) => (
        <Button variant="ghost" onClick={() => onEditar(u)} aria-label={`Editar a ${u.nombre}`}>
          {u.activo ? 'Editar' : 'Revisar'}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      etiqueta="Usuarios"
      columnas={columnas}
      filas={usuarios}
      idFila={(u) => u.id}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      vacio={<EmptyState title={textoVacio} />}
    />
  )
}
