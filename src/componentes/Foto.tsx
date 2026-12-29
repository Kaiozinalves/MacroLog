import { useEffect, useState } from 'react'
import './foto.css'

export function Foto({ arquivo, descricao }: { arquivo: Blob | undefined; descricao: string }) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (!arquivo) return
    const nova = URL.createObjectURL(arquivo)
    setUrl(nova)
    return () => URL.revokeObjectURL(nova)
  }, [arquivo])

  return <div className="foto">{url && <img src={url} alt={descricao} />}</div>
}
