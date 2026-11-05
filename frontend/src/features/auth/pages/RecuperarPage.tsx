import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { AuthTitulo } from '@/features/auth/components/AuthTitulo'
import { MensajeError } from '@/features/auth/components/MensajeError'
import { useRecuperarContrasena } from '@/features/auth/hooks/useRecuperarContrasena'
import { type RecuperarInput, recuperarSchema } from '@/features/auth/types/auth.schemas'
import { Button, Field, Input } from '@/shared/ui'

export function RecuperarPage() {
  const recuperar = useRecuperarContrasena()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecuperarInput>({ resolver: zodResolver(recuperarSchema) })

  if (recuperar.isSuccess) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <MailCheck size={40} className="text-success-text" aria-hidden />
        <AuthTitulo subtitulo="Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.">
          Revisa tu correo
        </AuthTitulo>
        <Link to="/login" className="text-[13px] font-semibold hover:underline">
          Volver a ingresar
        </Link>
      </div>
    )
  }

  return (
    <>
      <AuthTitulo subtitulo="Te enviaremos un enlace para crear una nueva contraseña">
        Recuperar contraseña
      </AuthTitulo>
      <form
        noValidate
        onSubmit={handleSubmit((d) => recuperar.mutate(d))}
        className="flex w-full flex-col gap-4"
      >
        <Field
          label="Correo Electrónico"
          htmlFor="correo"
          error={errors.correo?.message}
          ocultarEtiqueta
        >
          <Input
            id="correo"
            type="email"
            autoComplete="email"
            placeholder="Correo Electrónico"
            invalid={!!errors.correo}
            {...register('correo')}
          />
        </Field>
        <MensajeError mensaje={recuperar.error?.message} />
        <Button type="submit" size="lg" fullWidth loading={recuperar.isPending}>
          Enviar enlace
        </Button>
      </form>
      <Link to="/login" className="mt-4 text-[13px] font-semibold hover:underline">
        Volver a ingresar
      </Link>
    </>
  )
}
