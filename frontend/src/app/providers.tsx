import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { queryClient } from '@/app/query-client'
import { SesionProvider } from '@/features/auth'
import { Toaster } from '@/shared/ui'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SesionProvider>{children}</SesionProvider>
      <Toaster />
    </QueryClientProvider>
  )
}
