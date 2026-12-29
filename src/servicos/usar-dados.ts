import { useEffect, useMemo, useState, type DependencyList } from 'react'
import { conta, dados } from '.'
import type { Sessao } from './contratos'

// Ao mudar as dependências, o resultado anterior some na hora: mostrar os dados de um dia no outro faria gravar no dia errado.
export function useDados<T>(consultar: () => Promise<T>, dependencias: DependencyList): T | undefined {
  const vez = useMemo(() => ({}), dependencias)
  const [resultado, setResultado] = useState<{ vez: object; valor: T }>()

  useEffect(() => {
    let ultima = 0
    const atualizar = () => {
      const esta = ++ultima
      consultar().then(
        (valor) => esta === ultima && setResultado({ vez, valor }),
        (erro) =>
          esta === ultima &&
          setResultado((antes) => {
            if (antes?.vez === vez) return antes
            throw erro
          }),
      )
    }
    atualizar()
    const parar = dados.aoMudar(atualizar)
    // Outro aparelho pode ter registrado algo enquanto este estava em segundo plano.
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') atualizar()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      ultima = -1
      parar()
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [vez])

  return resultado?.vez === vez ? resultado.valor : undefined
}

export function useSessao() {
  const [sessao, setSessao] = useState<Sessao | null>()

  useEffect(() => {
    let atual = true
    const atualizar = () => conta.sessao().then((s) => atual && setSessao(s))
    atualizar()
    const parar = conta.aoMudar(atualizar)
    return () => {
      atual = false
      parar()
    }
  }, [])

  return sessao
}
