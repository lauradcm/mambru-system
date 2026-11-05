import { createBrowserRouter } from 'react-router'
import logo from '@/assets/logo-mambru.png'

// Ruta temporal; en la tarea 0.8 se reemplaza por las rutas que exporta cada feature.
function Temporal() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-8">
      <img src={logo} alt="Mambrú" className="w-30" />
    </main>
  )
}

export const router = createBrowserRouter([{ path: '/', element: <Temporal /> }])
