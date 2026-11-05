import { useGuardarProducto } from '@/features/inventario/hooks/useGuardarCatalogo'
import { useRenovarDiseno } from '@/features/inventario/hooks/useRenovarDiseno'
import type { Producto } from '@/features/inventario/types/inventario.types'
import { Badge, Button, Card, Switch } from '@/shared/ui'

/** RN-05: el diseño impreso se renueva cada 2 lotes (la alerta la crea producción, BR-018). */
export const LOTES_PARA_RENOVAR = 2

interface DisenoImpresoProps {
  producto: Producto
  editable: boolean
}

export function DisenoImpreso({ producto, editable }: DisenoImpresoProps) {
  const guardar = useGuardarProducto()
  const renovar = useRenovarDiseno()
  const lotes = producto.lotes_desde_cambio_diseno
  const cambiar = (es_impreso: boolean) => {
    const { codigo, nombre, categoria, precio_venta, activo } = producto
    guardar.mutate({
      id: producto.id,
      datos: { codigo, nombre, categoria, precio_venta, activo, es_impreso },
    })
  }

  return (
    <Card title="Diseño">
      <Switch
        label="Producto impreso"
        descripcion={editable ? undefined : 'Solo el Administrador lo cambia.'}
        checked={producto.es_impreso}
        disabled={!editable || guardar.isPending}
        onChange={(e) => cambiar(e.target.checked)}
      />
      {producto.es_impreso && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p>
            Lotes desde el último cambio de diseño:{' '}
            <strong className="tabular-nums">
              {lotes} de {LOTES_PARA_RENOVAR}
            </strong>
          </p>
          {lotes >= LOTES_PARA_RENOVAR && <Badge tone="warning">Renovar diseño</Badge>}
        </div>
      )}
      {producto.es_impreso && editable && lotes > 0 && (
        <Button
          variant="secondary"
          size="lg"
          className="mt-4"
          loading={renovar.isPending}
          onClick={() => renovar.mutate(producto.id)}
        >
          Diseño renovado
        </Button>
      )}
    </Card>
  )
}
