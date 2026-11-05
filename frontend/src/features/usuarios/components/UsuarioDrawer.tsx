import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { EstadoUsuario } from '@/features/usuarios/components/EstadoUsuario'
import { useActualizarUsuario } from '@/features/usuarios/hooks/useActualizarUsuario'
import {
  type Usuario,
  type UsuarioFormInput,
  usuarioFormSchema,
} from '@/features/usuarios/types/usuario.types'
import { ETIQUETA_ROL, ROLES } from '@/shared/config/roles'
import { Button, Drawer, Field, Select } from '@/shared/ui'

interface UsuarioDrawerProps {
  usuario: Usuario | null
  esUnoMismo: boolean
  onCerrar: () => void
}

/** BR-005: cambiar rol y activar. Uno mismo no puede quitarse el rol ni desactivarse. */
export function UsuarioDrawer({ usuario, esUnoMismo, onCerrar }: UsuarioDrawerProps) {
  const actualizar = useActualizarUsuario()
  const { register, handleSubmit } = useForm<UsuarioFormInput>({
    resolver: zodResolver(usuarioFormSchema),
    values: usuario ? { rol: usuario.rol, activo: usuario.activo } : undefined,
  })

  const guardar = (d: UsuarioFormInput) => {
    if (!usuario) return
    actualizar.mutate({ id: usuario.id, cambios: d }, { onSuccess: onCerrar })
  }

  return (
    <Drawer abierto={usuario !== null} onCerrar={onCerrar} titulo="Gestionar usuario">
      {usuario && (
        <form onSubmit={handleSubmit(guardar)} className="flex flex-col gap-5">
          <div>
            <p className="font-semibold">{usuario.nombre}</p>
            <p className="text-[13px] text-muted">{usuario.correo}</p>
            <div className="mt-2">
              <EstadoUsuario activo={usuario.activo} />
            </div>
          </div>
          <Field
            label="Rol"
            htmlFor="rol"
            hint={esUnoMismo ? 'No puedes quitarte el rol de Administrador.' : undefined}
          >
            <Select id="rol" disabled={esUnoMismo} {...register('rol')}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ETIQUETA_ROL[r]}
                </option>
              ))}
            </Select>
          </Field>
          <label className="flex min-h-12 items-center gap-3 rounded-control border border-border px-4">
            <input
              type="checkbox"
              className="size-5 accent-primary"
              disabled={esUnoMismo}
              {...register('activo')}
            />
            <span>
              <span className="block font-medium">Cuenta activa</span>
              <span className="text-[13px] text-muted">
                {esUnoMismo
                  ? 'No puedes desactivar tu propia cuenta.'
                  : 'Solo las cuentas activas pueden ingresar.'}
              </span>
            </span>
          </label>
          <div className="flex gap-2">
            <Button type="submit" loading={actualizar.isPending} disabled={esUnoMismo}>
              Guardar cambios
            </Button>
            <Button variant="ghost" onClick={onCerrar}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </Drawer>
  )
}
