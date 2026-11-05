import { createBrowserRouter } from 'react-router'
import { UiPage } from '@/app/dev/UiPage'
import { sistemaRoutes } from '@/features/sistema'

export const router = createBrowserRouter([
  ...sistemaRoutes,
  // Temporal (fase 0): catálogo de componentes; se borra en la fase 1.
  { path: '/_ui', element: <UiPage /> },
])
