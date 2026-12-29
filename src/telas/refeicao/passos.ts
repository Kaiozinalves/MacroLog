import { useLocation, useNavigate } from 'react-router'
import { useRascunho } from './rascunho'

type Passo = '/refeicao/buscar' | '/refeicao/prato' | '/refeicao/rotulo' | '/refeicao/alimento'
type Estado = { doEditor: boolean; nome?: string }

// Os passos sempre ocupam uma única posição no histórico, para "voltar" levar direto à tela de origem.
export function usePassos() {
  const navegar = useNavigate()
  const estado = useLocation().state as Estado | null
  const { definirFotoPendente } = useRascunho()

  function comecar(doEditor: boolean) {
    const abrir = (passo: Passo) => navegar(passo, { state: { doEditor } satisfies Estado })
    return {
      aoBuscar: () => abrir('/refeicao/buscar'),
      aoFotografarPrato(foto: File) {
        definirFotoPendente(foto)
        abrir('/refeicao/prato')
      },
      aoFotografarRotulo(foto: File) {
        definirFotoPendente(foto)
        abrir('/refeicao/rotulo')
      },
    }
  }

  return {
    comecar,
    nomeSugerido: estado?.nome,
    trocar: (passo: Passo, nome?: string) =>
      navegar(passo, { replace: true, state: { doEditor: estado?.doEditor ?? false, nome } satisfies Estado }),
    voltar: () => navegar(-1),
    concluir: () => (estado?.doEditor ? navegar(-1) : navegar('/refeicao', { replace: true })),
  }
}
