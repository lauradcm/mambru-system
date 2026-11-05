import type { ReactNode } from 'react'

export function AuthTitulo({ children, subtitulo }: { children: ReactNode; subtitulo?: string }) {
  return (
    <div className="mb-8 text-center">
      <h1 className="text-[40px] leading-12 font-medium">{children}</h1>
      {subtitulo && <p className="mt-2 text-[15px] text-muted">{subtitulo}</p>}
    </div>
  )
}
