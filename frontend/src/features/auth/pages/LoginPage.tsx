import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { AuthTitulo } from '@/features/auth/components/AuthTitulo'
import { MensajeError } from '@/features/auth/components/MensajeError'
import { useIngresar } from '@/features/auth/hooks/useIngresar'
import { useRedirigirAlIngresar } from '@/features/auth/hooks/useRedirigirAlIngresar'
import { type LoginInput, loginSchema } from '@/features/auth/types/auth.schemas'
import { Button, Field, Input, PasswordInput } from '@/shared/ui'

export function LoginPage() {
  const estado = useRedirigirAlIngresar()
  const ingresar = useIngresar()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  // Tras el login, el perfil se carga en segundo plano: el botón sigue en carga hasta redirigir.
  const cargando = ingresar.isPending || (ingresar.isSuccess && estado === 'anonimo')

  return (
    <>
      <AuthTitulo>Ingresar</AuthTitulo>
      <form
        noValidate
        onSubmit={handleSubmit((d) => ingresar.mutate(d))}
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
        <Field
          label="Contraseña"
          htmlFor="contrasena"
          error={errors.contrasena?.message}
          ocultarEtiqueta
        >
          <PasswordInput
            id="contrasena"
            autoComplete="current-password"
            placeholder="Contraseña"
            invalid={!!errors.contrasena}
            {...register('contrasena')}
          />
        </Field>
        <MensajeError mensaje={ingresar.error?.message} />
        <Button type="submit" size="lg" fullWidth loading={cargando}>
          Ingresar
        </Button>
      </form>
      <Link to="/recuperar" className="mt-4 text-[13px] font-semibold hover:underline">
        recuperar contraseña
      </Link>
      <p className="mt-6 text-[13px] text-muted">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-text hover:underline">
          Regístrate
        </Link>
      </p>
    </>
  )
}
