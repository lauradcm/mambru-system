import logo from '@/assets/logo-mambru.png'

// Pantalla provisional de la tarea 0.1; la reemplaza el router en la 0.3.
export function App() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-8">
      <div className="rounded-card bg-surface p-8 text-center shadow-card">
        <img src={logo} alt="Mambrú" className="mx-auto w-30" />
        <p className="mt-4 text-muted">ERP MIKLAM · scaffold</p>
      </div>
    </main>
  )
}
