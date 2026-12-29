import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import './vidro.css'
import './aviso.css'

type Aviso = { texto: string; acao?: { nome: string; executar: () => void } }

const Contexto = createContext<(aviso: Aviso) => void>(() => {})

export const useAviso = () => useContext(Contexto)

export function ProvedorDeAviso({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const avisar = useCallback((novo: Aviso) => setAviso(novo), [])

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(null), 7000)
    return () => clearTimeout(espera)
  }, [aviso])

  return (
    <Contexto value={avisar}>
      {children}
      <div className="aviso-area" role="status">
        {aviso && (
          <div className="vidro aviso">
            {aviso.texto}
            {aviso.acao && (
              <button
                onClick={() => {
                  aviso.acao!.executar()
                  setAviso(null)
                }}
              >
                {aviso.acao.nome}
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto>
  )
}
