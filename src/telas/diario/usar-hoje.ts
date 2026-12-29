import { useEffect, useState } from 'react'
import { chaveDoDia } from '../../dominio/data'

export function useHoje(): string {
  const [hoje, setHoje] = useState(() => chaveDoDia(new Date()))

  useEffect(() => {
    const conferir = () => setHoje(chaveDoDia(new Date()))
    const relogio = setInterval(conferir, 30_000)
    document.addEventListener('visibilitychange', conferir)
    return () => {
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', conferir)
    }
  }, [])

  return hoje
}
