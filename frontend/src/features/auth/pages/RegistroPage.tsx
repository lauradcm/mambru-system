import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { AuthTitulo } from '@/features/auth/components/AuthTitulo'
import { MensajeError } from '@/features/auth/components/MensajeError'
import { RequisitosContrasena } from '@/features/auth/components/RequisitosContrasena'
import { useRedirigirAlIngresar } from '@/features/auth/hooks/useRedirigirAlIngresar'
import { useRegistrarse } from '@/features/auth/hooks/useRegistrarse'
import { type RegistroInput, registroSchema } from '@/features/auth/types/auth.schemas'
import { Button, Field, Input, PasswordInput } from '@/shared/ui'

export function RegistroPage() {
  const estado = useRedirigirAlIngresar()
  const registrarse = useRegistrarse()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegistroInput>({
    resolver: zodResolver(registroSchema),
    defaultValues: { nombre: '', correo: '', contrasena: '', confirmacion: '' },
  })
  const cargando = registrarse.isPending || (registrarse.isSuccess && estado === 'anonimo')

  return (
    <>
      <AuthTitulo subtitulo="Crea tu cuenta de trabajo">Regístrate</AuthTitulo>
      <form
        noValidate
        onSubmit={handleSubmit((d) => registrarse.mutate(d))}
        className="flex w-full flex-col gap-4"
      >
        <Field
          label="Nombre completo"
          htmlFor="nombre"
          error={errors.nombre?.message}
          ocultarEtiqueta
        >
          <Input
            id="nombre"
            autoComplete="name"
            placeholder="Nombre completo"
            invalid={!!errors.nombre}
            {...register('nombre')}
          />
        </Field>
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
            autoComplete="new-password"
            placeholder="Contraseña"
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
        <MensajeError mensaje={registrarse.error?.message} />
        <Button type="submit" size="lg" fullWidth loading={cargando}>
          Crear cuenta
        </Button>
      </form>
      <p className="mt-6 text-[13px] text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-text hover:underline">
          Ingresa
        </Link>
      </p>
    </>
  )
}
