import type { Material } from '@/features/inventario'

interface MaterialesOfrecidosProps {
  materiales: Material[]
  seleccionados: string[]
  onCambiar: (ids: string[]) => void
}

/** Lista de casillas con los materiales activos (más los ya elegidos aunque estén inactivos). */
export function MaterialesOfrecidos({
  materiales,
  seleccionados,
  onCambiar,
}: MaterialesOfrecidosProps) {
  const visibles = materiales.filter((m) => m.activo || seleccionados.includes(m.id))
  const alternar = (id: string) =>
    onCambiar(
      seleccionados.includes(id) ? seleccionados.filter((s) => s !== id) : [...seleccionados, id],
    )

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[13px] font-medium">Materiales que ofrece</legend>
      <ul className="max-h-64 overflow-y-auto rounded-control border border-border">
        {visibles.map((m) => (
          <li key={m.id} className="border-b border-border last:border-b-0">
            <label className="flex min-h-12 cursor-pointer items-center gap-3 px-4">
              <input
                type="checkbox"
                className="size-5 accent-primary"
                checked={seleccionados.includes(m.id)}
                onChange={() => alternar(m.id)}
              />
              <span className="flex-1">{m.nombre}</span>
              <span className="text-[13px] text-muted">{m.unidad}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
