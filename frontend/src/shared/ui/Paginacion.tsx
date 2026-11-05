import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/Button'

interface PaginacionProps {
  /** Base 0. */
  pagina: number
  tamano: number
  total: number
  onCambiar: (pagina: number) => void
}

export function Paginacion({ pagina, tamano, total, onCambiar }: PaginacionProps) {
  const paginas = Math.max(1, Math.ceil(total / tamano))
  if (total <= tamano) return null
  const desde = pagina * tamano + 1
  const hasta = Math.min(total, desde + tamano - 1)
  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-[13px] text-muted">
        {desde}–{hasta} de {total} · Página {pagina + 1} de {paginas}
      </p>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="lg"
          disabled={pagina === 0}
          onClick={() => onCambiar(pagina - 1)}
        >
          <ChevronLeft size={18} aria-hidden /> Anterior
        </Button>
        <Button
          variant="ghost"
          size="lg"
          disabled={pagina >= paginas - 1}
          onClick={() => onCambiar(pagina + 1)}
        >
          Siguiente <ChevronRight size={18} aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
