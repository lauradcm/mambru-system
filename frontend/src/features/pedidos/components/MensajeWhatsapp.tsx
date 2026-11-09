import { MessageCircle, UserPlus } from 'lucide-react'
import { formatTelefono } from '@/features/clientes'
import { Button, Card } from '@/shared/ui'

interface MensajeWhatsappProps {
  texto: string
  telefono: string | null
  /** Sin cliente asignado: el número no está registrado (BR-021). */
  sinCliente: boolean
  onRegistrar: () => void
}

/** Una línea por mensaje con su hora (BR-021): "[09:15] quiero 50 cajas". */
export function lineasMensaje(texto: string) {
  return texto.split('\n').map((linea) => {
    const m = /^\[(\d{2}:\d{2})\] ?(.*)$/.exec(linea)
    return m ? { hora: m[1], texto: m[2] } : { hora: null, texto: linea }
  })
}

/** CUS-22: el mensaje original del cliente junto al formulario del borrador. */
export function MensajeWhatsapp({
  texto,
  telefono,
  sinCliente,
  onRegistrar,
}: MensajeWhatsappProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <MessageCircle size={20} aria-hidden className="text-success" />
        <span>
          <span className="block font-semibold">Mensaje de WhatsApp</span>
          <span className="text-[13px] text-muted tabular-nums">{formatTelefono(telefono)}</span>
        </span>
      </div>
      <ul aria-label="Mensajes del cliente" className="flex flex-col gap-2">
        {lineasMensaje(texto).map((l, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: las líneas solo se agregan al final
            key={i}
            className="w-fit max-w-full rounded-card rounded-tl-none bg-success-soft px-4 py-2"
          >
            <p className="whitespace-pre-wrap break-words">{l.texto}</p>
            {l.hora && <p className="text-right text-[13px] text-muted tabular-nums">{l.hora}</p>}
          </li>
        ))}
      </ul>
      {sinCliente && (
        <div role="status" className="flex flex-col gap-3 rounded-control bg-warning-soft p-3">
          <p className="font-semibold text-warning-text">Número no registrado</p>
          <p className="text-[15px]">Regístralo como cliente para poder confirmar el pedido.</p>
          <Button size="lg" variant="secondary" onClick={onRegistrar}>
            <UserPlus size={18} aria-hidden /> Registrar cliente
          </Button>
        </div>
      )}
    </Card>
  )
}
