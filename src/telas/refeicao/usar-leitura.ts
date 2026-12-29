import { useEffect, useState } from 'react'
import { ErroDeLeitura, type MotivoDeFalha } from '../../servicos/contratos'
import { comprimirImagem } from '../../servicos/imagem'

export type Leitura<T> =
  | { estado: 'lendo' }
  | { estado: 'pronta'; resultado: T; foto: Blob }
  | { estado: 'falhou'; motivo: MotivoDeFalha | 'imagem' }

export function useLeitura<T>(foto: File | null, ler: (foto: Blob, sinal: AbortSignal) => Promise<T>) {
  const [leitura, setLeitura] = useState<Leitura<T>>({ estado: 'lendo' })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!foto) return
    const controle = new AbortController()
    setLeitura({ estado: 'lendo' })

    async function executar(arquivo: File) {
      let comprimida: Blob
      try {
        comprimida = await comprimirImagem(arquivo)
      } catch {
        if (!controle.signal.aborted) setLeitura({ estado: 'falhou', motivo: 'imagem' })
        return
      }
      try {
        const resultado = await ler(comprimida, controle.signal)
        if (!controle.signal.aborted) setLeitura({ estado: 'pronta', resultado, foto: comprimida })
      } catch (erro) {
        if (controle.signal.aborted) return
        setLeitura({ estado: 'falhou', motivo: erro instanceof ErroDeLeitura ? erro.motivo : 'falha' })
      }
    }

    executar(foto)
    return () => controle.abort()
  }, [foto, tentativa])

  return { leitura, tentarDeNovo: () => setTentativa((t) => t + 1) }
}
