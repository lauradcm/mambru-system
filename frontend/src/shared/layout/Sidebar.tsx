import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router'
import logo from '@/assets/logo-mambru.png'
import type { Seccion } from '@/shared/config/navigation'
import { cn } from '@/shared/lib/cn'

interface SidebarProps {
  secciones: Seccion[]
  onSalir: () => void
  onNavegar?: () => void
}

/** Contenido de la barra lateral; AppShell lo muestra fijo (≥ 1024 px) o como cajón. */
export function Sidebar({ secciones, onSalir, onNavegar }: SidebarProps) {
  return (
    <nav aria-label="Menú principal" className="flex h-full w-60 flex-col bg-surface px-4 py-6">
      <img src={logo} alt="Mambrú" className="mx-auto mb-8 w-24" />
      <ul className="flex flex-1 flex-col gap-1">
        {secciones.map(({ path, label, icon: Icono }) => (
          <li key={path}>
            <NavLink
              to={path}
              end={path === '/'}
              onClick={onNavegar}
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center gap-3 rounded-pill px-4 text-[15px] transition-colors duration-(--duration-fast)',
                  isActive ? 'bg-primary font-semibold text-on-primary' : 'text-text hover:bg-bg',
                )
              }
            >
              <Icono size={18} aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSalir}
        className="flex h-11 items-center gap-3 rounded-pill px-4 text-[15px] text-text hover:bg-bg"
      >
        <LogOut size={18} aria-hidden />
        Salir
      </button>
    </nav>
  )
}
