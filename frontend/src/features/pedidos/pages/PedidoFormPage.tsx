import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router'
import { useProductos } from '@/features/inventario'
import { BorradorWhatsapp } from '@/features/pedidos/components/BorradorWhatsapp'
import { ClienteBuscador } from '@/features/pedidos/components/ClienteBuscador'
import { EntregaSelector } from '@/features/pedidos/components/EntregaSelector'
import { FaltantesModal } from '@/features/pedidos/components/FaltantesModal'
import { PedidoItemFila } from '@/features/pedidos/components/PedidoItemFila'
import {
  useConfirmarPedido,
  useGuardarBorrador,
  usePedido,
} from '@/features/pedidos/hooks/usePedidos'
import { totalPedido } from '@/features/pedidos/lib/disponibilidad'
import { FILA, valoresIniciales } from '@/features/pedidos/lib/formulario'
import {
  type PedidoForm,
  type PedidoFormInput,
  pedidoFormSchema,
} from '@/features/pedidos/types/pedidos.schemas'
import type { Confirmacion, PedidoDetalle } from '@/features/pedidos/types/pedidos.types'
import { SECCIONES } from '@/shared/config/navigation'
import { formatSoles } from '@/shared/lib/format'
import { Button, Card, PageHeader, Skeleton } from '@/shared/ui'

/** CUS-23: nuevo pedido o edición de un borrador; "Confirmar pedido" guarda y confirma. */
export function PedidoFormPage() {
  const { id = '' } = useParams()
  const existente = usePedido(id)
  if (id && existente.isPending) return <Skeleton className="h-96 w-full" />
  if (id && existente.data?.estado !== 'BORRADOR') {
    return (
      <p role="alert" className="text-danger-text">
        Solo se edita un pedido en borrador.
      </p>
    )
  }
  return <Formulario id={id || undefined} pedido={existente.data ?? null} />
}

function Formulario({ id, pedido }: { id?: string; pedido: PedidoDetalle | null }) {
  const navigate = useNavigate()
  const productos = useProductos()
  const guardar = useGuardarBorrador()
  const confirmar = useConfirmarPedido()
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)
  const [errorConfirmar, setErrorConfirmar] = useState<string>()
  const { register, control, handleSubmit, watch, setValue, formState } = useForm<
    PedidoFormInput,
    unknown,
    PedidoForm
  >({
    resolver: zodResolver(pedidoFormSchema),
    defaultValues: valoresIniciales(pedido),
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const items = watch('items')
  const tipo = watch('tipo_entrega')
  const clienteId = watch('cliente_id')
  const elegirCliente = (v: string) => setValue('cliente_id', v)
  const activos = (productos.data ?? []).filter((p) => p.activo)
  const total = totalPedido(items, (pid) => activos.find((p) => p.id === pid)?.precio_venta)
  const detalle = (pid: string) => navigate(`${SECCIONES.pedidos.path}/${pid}`)

  const guardarBorrador = (datos: PedidoForm) =>
    guardar.mutate({ datos, id }, { onSuccess: (p) => detalle(p.id) })
  const guardarYConfirmar = (datos: PedidoForm) => {
    if (!datos.cliente_id) return setErrorConfirmar('Para confirmar, elige un cliente.')
    if (datos.tipo_entrega === 'PROGRAMADA' && !datos.fecha_entrega)
      return setErrorConfirmar('Elige la fecha de entrega.')
    setErrorConfirmar(undefined)
    guardar.mutate(
      { datos, id },
      {
        onSuccess: (p) =>
          confirmar.mutate(p.id, {
            onSuccess: (r) => (r.faltantes.length ? setConfirmacion(r) : detalle(p.id)),
            onError: () => detalle(p.id),
          }),
      },
    )
  }

  return (
    <>
      <PageHeader
        title={pedido ? `Editar ${pedido.codigo}` : 'Nuevo pedido'}
        subtitle="Los precios y el total los confirma el servidor"
      />
      <BorradorWhatsapp pedido={pedido} clienteId={clienteId} onCliente={elegirCliente}>
        <Card className="mx-auto flex w-full max-w-2xl flex-col gap-6">
          <ClienteBuscador
            clienteId={clienteId}
            onCambiar={elegirCliente}
            telefonoSugerido={pedido?.mensajes[0]?.telefono}
          />
          <ul aria-label="Productos del pedido" className="flex flex-col gap-3">
            {fields.map((f, i) => (
              <PedidoItemFila
                key={f.id}
                indice={i}
                productos={activos}
                valores={items[i] ?? FILA}
                register={register}
                errores={formState.errors.items}
                onQuitar={fields.length > 1 ? () => remove(i) : undefined}
              />
            ))}
          </ul>
          <Button variant="secondary" onClick={() => append(FILA)}>
            <Plus size={16} aria-hidden /> Agregar producto
          </Button>
          <EntregaSelector
            tipo={tipo}
            register={register}
            errorFecha={
              errorConfirmar === 'Elige la fecha de entrega.' ? errorConfirmar : undefined
            }
          />
          <output
            aria-live="polite"
            className="flex items-baseline justify-between rounded-control bg-primary-soft px-4 py-3"
          >
            <span className="text-[13px]">Total</span>
            <span className="text-lg font-semibold tabular-nums">{formatSoles(total)}</span>
          </output>
          {errorConfirmar && (
            <p role="alert" className="text-danger-text">
              {errorConfirmar}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              size="lg"
              variant="secondary"
              loading={guardar.isPending && !confirmar.isPending}
              onClick={handleSubmit(guardarBorrador)}
            >
              Guardar borrador
            </Button>
            <Button
              size="lg"
              loading={confirmar.isPending}
              onClick={handleSubmit(guardarYConfirmar)}
            >
              Confirmar pedido
            </Button>
          </div>
        </Card>
      </BorradorWhatsapp>
      <FaltantesModal
        confirmacion={confirmacion}
        onCerrar={() => confirmacion && detalle(confirmacion.pedido.id)}
      />
    </>
  )
}
