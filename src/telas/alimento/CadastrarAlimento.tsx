import { Topo } from '../../componentes/Topo'
import { usePassos } from '../refeicao/passos'
import { itemDoAlimento, useRascunho } from '../refeicao/rascunho'
import { FormularioDeAlimento } from './FormularioDeAlimento'

export function CadastrarAlimento() {
  const { adicionar } = useRascunho()
  const { nomeSugerido, trocar, concluir } = usePassos()

  return (
    <div className="tela">
      <Topo titulo="Cadastrar alimento" acao="Voltar" aoVoltar={() => trocar('/refeicao/buscar')} />
      <FormularioDeAlimento
        inicial={{ nome: nomeSugerido }}
        aoSalvar={(alimento, porcao) => {
          adicionar([itemDoAlimento(alimento, porcao, 'manual')])
          concluir()
        }}
      />
    </div>
  )
}
