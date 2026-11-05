import { RecetaAgregar } from '@/features/inventario/components/RecetaAgregar'
import { RecetaFila } from '@/features/inventario/components/RecetaFila'
import { useMateriales, useReceta } from '@/features/inventario/hooks/useCatalogo'
import {
  useGuardarRecetaItem,
  useQuitarRecetaItem,
} from '@/features/inventario/hooks/useGuardarCatalogo'
import { Button, Card, EmptyState, Skeleton } from '@/shared/ui'

interface RecetaEditorProps {
  productoId: string
  /** Solo el Administrador edita (RLS de `recetas`). */
  editable: boolean
}

/** CUS-10: materiales por unidad de producto (base de BR-014 en la fase 4). */
export function RecetaEditor({ productoId, editable }: RecetaEditorProps) {
  const receta = useReceta(productoId)
  const materiales = useMateriales()
  const guardar = useGuardarRecetaItem(productoId)
  const quitar = useQuitarRecetaItem(productoId)

  const enReceta = new Set(receta.data?.map((r) => r.material_id))
  const disponibles = materiales.data?.filter((m) => m.activo && !enReceta.has(m.id)) ?? []

  return (
    <Card title="Receta (por unidad)">
      {receta.error ? (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-danger-text">{receta.error.message}</p>
          <Button variant="secondary" onClick={() => receta.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : receta.isPending ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : receta.data.length === 0 ? (
        <EmptyState
          title="Sin receta"
          description={editable ? 'Agrega los materiales que lleva cada unidad.' : undefined}
        />
      ) : (
        <ul>
          {receta.data.map((item) => (
            <RecetaFila
              key={`${item.material_id}-${item.cantidad_por_unidad}`}
              item={item}
              editable={editable}
              guardando={guardar.isPending}
              onGuardar={(cantidad) =>
                guardar.mutate({ material_id: item.material_id, cantidad_por_unidad: cantidad })
              }
              onQuitar={() => quitar.mutate(item.material_id)}
            />
          ))}
        </ul>
      )}
      {editable && !materiales.isPending && (
        <div className="mt-4 border-t border-border pt-4">
          <RecetaAgregar
            materiales={disponibles}
            guardando={guardar.isPending}
            onAgregar={(item, limpiar) => guardar.mutate(item, { onSuccess: limpiar })}
          />
        </div>
      )}
    </Card>
  )
}
