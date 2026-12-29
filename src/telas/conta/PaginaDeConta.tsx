import type { ReactNode } from 'react'
import './conta.css'

export function PaginaDeConta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="tela conta">
      <h1>{titulo}</h1>
      {children}
    </main>
  )
}
