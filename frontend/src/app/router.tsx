import { createBrowserRouter } from 'react-router'
import { UiPage } from '@/app/dev/UiPage'
import logo from '@/assets/logo-mambru.png'

// Ruta temporal; en la tarea 0.8 se reemplaza por las rutas que exporta cada feature.
function Temporal() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-8">
      <img src={logo} alt="Mambrú" className="w-30" />
    </main>
  )
}

export const router = createBrowserRouter([
  { path: '/', element: <Temporal /> },
  // Temporal (fase 0): catálogo de componentes; se borra en la fase 1.
  { path: '/_ui', element: <UiPage /> },
])
