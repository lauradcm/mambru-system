import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { AuthTitulo } from '@/features/auth/components/AuthTitulo'
import { MensajeError } from '@/features/auth/components/MensajeError'
import { RequisitosContrasena } from '@/features/auth/components/RequisitosContrasena'
import { useActualizarContrasena } from '@/features/auth/hooks/useActualizarContrasena'
import { useSesion } from '@/features/auth/hooks/useSesion'
import {
  type NuevaContrasenaInput,
  nuevaContrasenaSchema,
} from '@/features/auth/types/auth.schemas'
import { toast } from '@/shared/hooks/useToast'
import { Button, Field, PasswordInput, Spinner } from '@/shared/ui'

/** Se llega desde el enlace del correo: Supabase abre una sesión de recuperación. */
export function NuevaContrasenaPage() {
  const { estado } = useSesion()
  const navigate = useNavigate()
  const actualizar = useActualizarContrasena()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NuevaContrasenaInput>({
    resolver: zodResolver(nuevaContrasenaSchema),
    defaultValues: { contrasena: '', confirmacion: '' },
  })

  if (estado === 'cargando') return <Spinner className="size-6 text-primary" />
  if (estado !== 'autenticado') {
    return (
      <div className="flex flex-col items-center text-center">
        <AuthTitulo subtitulo="El enlace venció o ya se usó. Solicita uno nuevo.">
          Enlace no válido
        </AuthTitulo>
        <Link to="/recuperar" className="text-[13px] font-semibold hover:underline">
          Solicitar un nuevo enlace
        </Link>
      </div>
    )
  }

  const enviar = (d: NuevaContrasenaInput) =>
    actualizar.mutate(d, {
      onSuccess: () => {
        toast.exito('Tu contraseña se actualizó.')
        navigate('/', { replace: true })
      },
    })

  return (
    <>
      <AuthTitulo subtitulo="Elige una contraseña que no hayas usado antes">
        Nueva contraseña
      </AuthTitulo>
      <form noValidate onSubmit={handleSubmit(enviar)} className="flex w-full flex-col gap-4">
        <Field
          label="Nueva contraseña"
          htmlFor="contrasena"
          error={errors.contrasena?.message}
          ocultarEtiqueta
        >
          <PasswordInput
            id="contrasena"
            autoComplete="new-password"
            placeholder="Nueva contraseña"
            invalid={!!errors.contrasena}
            {...register('contrasena')}
          />
        </Field>
        <RequisitosContrasena contrasena={watch('contrasena')} />
        <Field
          label="Confirmar contraseña"
          htmlFor="confirmacion"
          error={errors.confirmacion?.message}
          ocultarEtiqueta
        >
          <PasswordInput
            id="confirmacion"
            autoComplete="new-password"
            placeholder="Confirmar contraseña"
            invalid={!!errors.confirmacion}
            {...register('confirmacion')}
          />
        </Field>
        <MensajeError mensaje={actualizar.error?.message} />
        <Button type="submit" size="lg" fullWidth loading={actualizar.isPending}>
          Guardar contraseña
        </Button>
      </form>
    </>
  )
}
