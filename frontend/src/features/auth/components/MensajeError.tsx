export function MensajeError({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null
  return (
    <p
      role="alert"
      className="rounded-control bg-danger-soft px-4 py-3 text-[13px] text-danger-text"
    >
      {mensaje}
    </p>
  )
}
