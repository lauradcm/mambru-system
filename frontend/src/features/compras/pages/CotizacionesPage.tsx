import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CompararPrecios } from '@/features/compras/components/CompararPrecios'
import { ComprasNav } from '@/features/compras/components/ComprasNav'
import { CotizacionesTable } from '@/features/compras/components/CotizacionesTable'
import { CotizacionModal } from '@/features/compras/components/CotizacionModal'
import { useCotizaciones } from '@/features/compras/hooks/useCotizaciones'
import { useProveedores } from '@/features/compras/hooks/useProveedores'
import type { MaterialRef } from '@/features/compras/types/compras.types'
import { Button, Card, Field, PageHeader, Select, Tabs } from '@/shared/ui'

type Vista = 'proveedor' | 'comparar'

/** CUS-05 y CUS-06: cotizaciones por proveedor y comparación de precios por material. */
export function CotizacionesPage() {
  const cotizaciones = useCotizaciones()
  const proveedores = useProveedores()
  const [params, setParams] = useSearchParams()
  const [registrando, setRegistrando] = useState(false)
  const vista: Vista = params.get('vista') === 'comparar' ? 'comparar' : 'proveedor'
  const proveedorId = params.get('proveedor') ?? ''
  const fijar = (clave: string, valor: string) =>
    setParams(
      (p) => {
        if (valor) p.set(clave, valor)
        else p.delete(clave)
        return p
      },
      { replace: true },
    )

  const datos = cotizaciones.data ?? []
  const materiales = [...new Map(datos.map((c) => [c.material.id, c.material])).values()].sort(
    (a, b) => a.nombre.localeCompare(b.nombre),
  )
  const material: MaterialRef | undefined =
    materiales.find((m) => m.id === params.get('material')) ?? materiales[0]

  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Cotizaciones y comparación de precios"
        actions={
          <Button size="lg" onClick={() => setRegistrando(true)}>
            <Plus size={18} aria-hidden /> Registrar cotización
          </Button>
        }
      />
      <ComprasNav />
      <Card className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Tabs
            etiqueta="Vista de cotizaciones"
            activa={vista}
            onCambiar={(v) => fijar('vista', v === 'comparar' ? v : '')}
            tabs={[
              { id: 'proveedor', label: 'Por proveedor' },
              { id: 'comparar', label: 'Comparar' },
            ]}
          />
          <div className="w-full sm:w-72">
            {vista === 'proveedor' ? (
              <Field label="Proveedor" htmlFor="filtro-proveedor">
                <Select
                  id="filtro-proveedor"
                  value={proveedorId}
                  onChange={(e) => fijar('proveedor', e.target.value)}
                >
                  <option value="">Todos los proveedores</option>
                  {proveedores.data?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.razon_social}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : (
              <Field label="Material" htmlFor="filtro-material">
                <Select
                  id="filtro-material"
                  value={material?.id ?? ''}
                  onChange={(e) => fijar('material', e.target.value)}
                >
                  {materiales.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        </div>
        {vista === 'comparar' && material ? (
          <CompararPrecios cotizaciones={datos} material={material} />
        ) : (
          <CotizacionesTable
            cotizaciones={cotizaciones.data?.filter(
              (c) => !proveedorId || c.proveedor.id === proveedorId,
            )}
            cargando={cotizaciones.isPending}
            error={cotizaciones.error?.message ?? null}
            onReintentar={() => cotizaciones.refetch()}
            vacio={proveedorId ? 'Este proveedor no tiene cotizaciones' : 'Aún no hay cotizaciones'}
          />
        )}
      </Card>
      <CotizacionModal abierto={registrando} onCerrar={() => setRegistrando(false)} />
    </>
  )
}
