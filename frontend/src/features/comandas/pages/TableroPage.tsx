import { ClipboardList } from 'lucide-react'
import { LayoutGroup } from 'motion/react'
import { useState } from 'react'
import { ColumnaComandas } from '@/features/comandas/components/ColumnaComandas'
import { useComandasRealtime, useTablero } from '@/features/comandas/hooks/useComandas'
import { COLUMNAS, fechaEntrega, ordenar } from '@/features/comandas/lib/tablero'
import { fechaHoy } from '@/shared/lib/format'
import { Button, EmptyState, Field, Input, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-25: tablero de comandas en tiempo real (Realtime + Motion). */
export function TableroPage() {
  useComandasRealtime()
  const tablero = useTablero()
  const [fecha, setFecha] = useState('')
  const hoy = fechaHoy()
  const visibles = ordenar(
    (tablero.data ?? []).filter((c) => !fecha || fechaEntrega(c, hoy) === fecha),
  )

  return (
    <>
      <PageHeader
        title="Comandas"
        subtitle="Se actualiza sola cuando alguien confirma, alista o entrega"
        actions={
          <div className="flex items-end gap-2">
            <Field label="Fecha de entrega" htmlFor="filtro-fecha">
              <Input
                id="filtro-fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </Field>
            {fecha && (
              <Button size="lg" variant="ghost" onClick={() => setFecha('')}>
                Todas
              </Button>
            )}
          </div>
        }
      />
      {tablero.isPending ? (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {COLUMNAS.map((c) => (
            <Skeleton key={c.estado} className="h-64 w-full rounded-card" />
          ))}
        </div>
      ) : tablero.isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-12">
          <p className="text-danger-text">{tablero.error.message}</p>
          <Button variant="secondary" onClick={() => tablero.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : tablero.data.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={20} />}
          title="No hay comandas"
          description="Aparecen al confirmar un pedido."
        />
      ) : (
        <LayoutGroup>
          <div className="grid items-start gap-4 md:grid-cols-3 xl:grid-cols-5">
            {COLUMNAS.map(({ estado, acento }) => (
              <ColumnaComandas
                key={estado}
                estado={estado}
                acento={acento}
                comandas={visibles.filter((c) => c.estado === estado)}
                hoy={hoy}
              />
            ))}
          </div>
        </LayoutGroup>
      )}
    </>
  )
}
