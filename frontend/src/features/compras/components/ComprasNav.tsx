import { useLocation, useNavigate } from 'react-router'
import { SECCIONES } from '@/shared/config/navigation'
import { Tabs } from '@/shared/ui'

const BASE = SECCIONES.compras.path
const PESTANAS = [
  { id: BASE, label: 'Compras' },
  { id: `${BASE}/proveedores`, label: 'Proveedores' },
  { id: `${BASE}/cotizaciones`, label: 'Cotizaciones' },
]

/** Pestañas del módulo de compras; cada una es una ruta (se puede enlazar y recargar). */
export function ComprasNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <div className="mb-4">
      <Tabs
        etiqueta="Secciones de compras"
        activa={pathname}
        onCambiar={navigate}
        tabs={PESTANAS}
      />
    </div>
  )
}
