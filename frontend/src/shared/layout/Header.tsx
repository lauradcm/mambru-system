import { Bell, Menu, Search } from 'lucide-react'
import { saludoSegunHora } from '@/shared/lib/saludo'

interface HeaderProps {
  nombre: string
  correo: string
  onAbrirMenu: () => void
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function Header({ nombre, correo, onAbrirMenu }: HeaderProps) {
  const primerNombre = nombre.split(/\s+/)[0] ?? nombre
  return (
    <header className="flex flex-wrap items-center gap-4 pb-6">
      <button
        type="button"
        onClick={onAbrirMenu}
        aria-label="Abrir menú"
        className="grid size-11 place-items-center rounded-control bg-surface lg:hidden"
      >
        <Menu size={20} aria-hidden />
      </button>
      <div className="flex-1">
        <p className="text-[22px] leading-7 font-semibold md:text-[28px] md:leading-9">
          Hola {primerNombre} <span aria-hidden>👋</span>
        </p>
        <p className="text-[13px] text-muted">{saludoSegunHora()}</p>
      </div>
      <label className="hidden h-11 items-center gap-2 rounded-pill bg-surface px-4 text-muted md:flex">
        <Search size={16} aria-hidden />
        <span className="sr-only">Buscar</span>
        {/* Visual en la fase 1: la búsqueda global llega con los módulos de negocio. */}
        <input
          placeholder="Buscar"
          disabled
          className="w-40 bg-transparent text-[15px] outline-none"
        />
      </label>
      <button
        type="button"
        aria-label="Notificaciones"
        className="relative grid size-11 place-items-center rounded-pill bg-surface"
      >
        <Bell size={18} aria-hidden />
        <span aria-hidden className="absolute top-2.5 right-3 size-2 rounded-pill bg-primary" />
      </button>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 place-items-center rounded-pill bg-primary-soft text-[13px] font-semibold"
        >
          {iniciales(nombre)}
        </span>
        <div className="hidden sm:block">
          <p className="text-[13px] font-semibold">{nombre}</p>
          <p className="text-[13px] text-muted">{correo}</p>
        </div>
      </div>
    </header>
  )
}
