import {
  ChartColumn,
  ClipboardList,
  Contact,
  Factory,
  LayoutGrid,
  type LucideIcon,
  Package,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  UserCog,
} from 'lucide-react'
import type { Rol } from '@/shared/config/roles'

export interface Seccion {
  path: string
  label: string
  icon: LucideIcon
  /** Quién puede abrir la ruta (el Administrador hereda al Trabajador). */
  roles: readonly Rol[]
  /** Quién la ve en el menú (docs/05-design-system.md, "Menú por rol"). */
  menu: readonly Rol[]
  /** Fase del plan en que se construye; antes muestra "Disponible en la fase N". */
  fase: number
}

const TODOS = ['ADMINISTRADOR', 'TRABAJADOR'] as const
const ADMIN = ['ADMINISTRADOR'] as const
const TRABAJADOR = ['TRABAJADOR'] as const

/** Única fuente de las secciones de la app: menú, roles y marcadores de posición. */
export const SECCIONES = {
  inicio: { path: '/', label: 'Inicio', icon: LayoutGrid, roles: TODOS, menu: TODOS, fase: 1 },
  pedidos: {
    path: '/pedidos',
    label: 'Pedidos',
    icon: ShoppingBag,
    roles: TODOS,
    menu: TODOS,
    fase: 5,
  },
  comandas: {
    path: '/comandas',
    label: 'Comandas',
    icon: ClipboardList,
    roles: TODOS,
    menu: TODOS,
    fase: 5,
  },
  produccion: {
    path: '/produccion',
    label: 'Producción',
    icon: Factory,
    roles: TODOS,
    menu: TODOS,
    fase: 4,
  },
  inventario: {
    path: '/inventario',
    label: 'Inventario',
    icon: Package,
    roles: TODOS,
    menu: TODOS,
    fase: 2,
  },
  compras: {
    path: '/compras',
    label: 'Compras',
    icon: ShoppingCart,
    roles: ADMIN,
    menu: ADMIN,
    fase: 3,
  },
  recepcion: {
    path: '/recepcion',
    label: 'Recepción',
    icon: PackageCheck,
    roles: TODOS,
    menu: TRABAJADOR,
    fase: 3,
  },
  // Q-13: el Trabajador puede crear clientes (RF-20), pero el menú del diseño solo lo muestra al Administrador.
  clientes: {
    path: '/clientes',
    label: 'Clientes',
    icon: Contact,
    roles: TODOS,
    menu: ADMIN,
    fase: 5,
  },
  reportes: {
    path: '/reportes',
    label: 'Reportes',
    icon: ChartColumn,
    roles: ADMIN,
    menu: ADMIN,
    fase: 7,
  },
  usuarios: {
    path: '/usuarios',
    label: 'Usuarios',
    icon: UserCog,
    roles: ADMIN,
    menu: ADMIN,
    fase: 1,
  },
} satisfies Record<string, Seccion>

const ORDEN: Seccion[] = Object.values(SECCIONES)

export function menuPara(rol: Rol): Seccion[] {
  return ORDEN.filter((s) => s.menu.includes(rol))
}

export function seccionesPendientes(faseActual: number): Seccion[] {
  return ORDEN.filter((s) => s.fase > faseActual)
}
