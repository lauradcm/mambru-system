import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMateriales, useReceta } from '@/features/inventario'
import { PasoMateriales } from '@/features/produccion/components/PasoMateriales'
import { PasoOrigen } from '@/features/produccion/components/PasoOrigen'
import { PasoProducto } from '@/features/produccion/components/PasoProducto'
import { PasosIndicador } from '@/features/produccion/components/PasosIndicador'
import { useCrearLote } from '@/features/produccion/hooks/useOperacionesLote'
import { calcularEsperados } from '@/features/produccion/lib/esperados'
import type { OrigenLote } from '@/features/produccion/types/produccion.types'
import { SECCIONES } from '@/shared/config/navigation'
import { DURACION, EASE_OUT_SOFT } from '@/shared/lib/motion'
import { Button, Card, PageHeader, Skeleton } from '@/shared/ui'

const PASOS = ['Producto y cantidad', 'Origen', 'Materiales']

const aNumero = (v: string) => Number(v.trim().replace(',', '.'))

/** CUS-14: nuevo lote en tres pasos, una tarea por pantalla (pensado para tableta). */
export function NuevoLotePage() {
  const navigate = useNavigate()
  const reducir = useReducedMotion()
  const crear = useCrearLote()
  const [paso, setPaso] = useState(0)
  const [direccion, setDireccion] = useState(1)
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [origen, setOrigen] = useState<OrigenLote>('STOCK')
  const [intento, setIntento] = useState(false)
  const receta = useReceta(productoId)
  const materiales = useMateriales()

  const n = aNumero(cantidad)
  const cantidadValida = Number.isFinite(n) && n > 0
  const errorCantidad =
    intento && !cantidadValida ? 'Ingresa una cantidad mayor que cero.' : undefined
  const esperados = calcularEsperados(
    receta.data ?? [],
    materiales.data ?? [],
    cantidadValida ? n : 0,
  )

  const ir = (destino: number) => {
    setDireccion(destino > paso ? 1 : -1)
    setPaso(destino)
  }
  const siguiente = () => {
    setIntento(true)
    if (paso === 0 && (!productoId || !cantidadValida)) return
    ir(paso + 1)
  }
  const crearLote = () =>
    crear.mutate(
      { producto_id: productoId, cantidad_planificada: n, origen },
      { onSuccess: (lote) => navigate(`${SECCIONES.produccion.path}/lotes/${lote.id}`) },
    )

  const desplazamiento = reducir ? 0 : 24 * direccion
  return (
    <>
      <PageHeader title="Nuevo lote" subtitle={`Paso ${paso + 1} de ${PASOS.length}`} />
      <Card className="mx-auto w-full max-w-xl overflow-hidden">
        <PasosIndicador pasos={PASOS} actual={paso} />
        <AnimatePresence mode="wait" initial={false} custom={direccion}>
          <motion.div
            key={paso}
            initial={{ opacity: 0, x: desplazamiento }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -desplazamiento }}
            transition={{
              duration: reducir ? DURACION.rapida : DURACION.base,
              ease: EASE_OUT_SOFT,
            }}
          >
            {paso === 0 && (
              <PasoProducto
                productoId={productoId}
                cantidad={cantidad}
                error={errorCantidad ?? (intento && !productoId ? 'Elige un producto.' : undefined)}
                onProducto={setProductoId}
                onCantidad={setCantidad}
              />
            )}
            {paso === 1 && <PasoOrigen origen={origen} onCambiar={setOrigen} />}
            {paso === 2 &&
              (receta.isPending || materiales.isPending ? (
                <Skeleton className="h-48 w-full" />
              ) : esperados.length === 0 ? (
                <p role="alert" className="text-base text-danger-text">
                  Este producto no tiene receta. Pídele al Administrador que la agregue en
                  Inventario.
                </p>
              ) : (
                <PasoMateriales esperados={esperados} />
              ))}
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex flex-wrap justify-between gap-2">
          <Button
            size="lg"
            variant="ghost"
            onClick={() => (paso === 0 ? navigate(SECCIONES.produccion.path) : ir(paso - 1))}
          >
            {paso === 0 ? 'Cancelar' : 'Atrás'}
          </Button>
          {paso < PASOS.length - 1 ? (
            <Button size="lg" onClick={siguiente}>
              Siguiente
            </Button>
          ) : (
            <Button
              size="lg"
              loading={crear.isPending}
              disabled={esperados.length === 0}
              onClick={crearLote}
            >
              Crear lote
            </Button>
          )}
        </div>
      </Card>
    </>
  )
}
