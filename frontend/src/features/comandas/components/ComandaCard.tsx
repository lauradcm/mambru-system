import { motion, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router'
import { useMoverComanda } from '@/features/comandas/hooks/useComandas'
import { accionDe, etiquetaPrioridad } from '@/features/comandas/lib/tablero'
import type { ComandaTablero } from '@/features/comandas/types/comandas.types'
import { SECCIONES } from '@/shared/config/navigation'
import { cn } from '@/shared/lib/cn'
import { formatCantidad } from '@/shared/lib/format'
import { DURACION, EASE_OUT_SOFT } from '@/shared/lib/motion'
import { Button } from '@/shared/ui'

interface ComandaCardProps {
  comanda: ComandaTablero
  hoy: string
}

/** Tarjeta del tablero: código, cliente, productos, prioridad y su acción directa. */
export function ComandaCard({ comanda, hoy }: ComandaCardProps) {
  const reducir = useReducedMotion()
  const navigate = useNavigate()
  const mover = useMoverComanda()
  const { pedido } = comanda
  const accion = accionDe(comanda.estado)
  const prioridad = etiquetaPrioridad(comanda, hoy)

  return (
    <motion.li
      // `layout` hace que la tarjeta viaje de columna; con movimiento reducido, solo fundido.
      layout={reducir ? false : 'position'}
      layoutId={reducir ? undefined : comanda.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducir ? DURACION.rapida : DURACION.lenta, ease: EASE_OUT_SOFT }}
      className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-card"
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(`${SECCIONES.pedidos.path}/${pedido.id}`)}
          className="text-left text-base font-semibold whitespace-nowrap text-info-text hover:underline"
        >
          {pedido.codigo}
        </button>
        {comanda.estado !== 'ENTREGADA' && (
          <span
            className={cn(
              'rounded-pill px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap',
              prioridad === 'Hoy' || prioridad.startsWith('Atrasada')
                ? 'bg-primary-soft text-text'
                : 'bg-bg text-muted',
            )}
          >
            {prioridad}
          </span>
        )}
      </div>
      <p className="text-base">{pedido.cliente?.nombre ?? 'Sin cliente'}</p>
      <ul className="text-[13px] text-muted">
        {pedido.items.map((i) => (
          <li key={i.producto.nombre}>
            {formatCantidad(i.cantidad)} × {i.producto.nombre}
          </li>
        ))}
      </ul>
      {accion && (
        <Button
          size="lg"
          fullWidth
          variant={accion.tipo === 'entrega' ? 'primary' : 'secondary'}
          loading={mover.isPending}
          onClick={() =>
            accion.tipo === 'entrega'
              ? navigate(`${SECCIONES.pedidos.path}/${pedido.id}/entrega`)
              : mover.mutate({ id: comanda.id, estado: accion.destino, codigo: pedido.codigo })
          }
        >
          {accion.texto}
        </Button>
      )}
    </motion.li>
  )
}
