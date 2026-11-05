import { Constants, type Enums } from '@/shared/types/database'

/** BR-001: solo dos roles, idénticos al enum `rol_usuario` de la base. */
export type Rol = Enums<'rol_usuario'>

export const ROLES = Constants.public.Enums.rol_usuario

export const ETIQUETA_ROL: Record<Rol, string> = {
  ADMINISTRADOR: 'Administrador',
  TRABAJADOR: 'Trabajador',
}

/** El Administrador hereda todo lo del Trabajador (docs/04-api-contracts.md). */
export function tieneRol(rol: Rol, permitidos: readonly Rol[]): boolean {
  return rol === 'ADMINISTRADOR' || permitidos.includes(rol)
}
