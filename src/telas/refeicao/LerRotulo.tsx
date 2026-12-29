import { Navigate } from 'react-router'
import { Foto } from '../../componentes/Foto'
import { Topo } from '../../componentes/Topo'
import { leitorDeFoto } from '../../servicos'
import { FormularioDeAlimento } from '../alimento/FormularioDeAlimento'
import { AndamentoDaLeitura } from './AndamentoDaLeitura'
import { usePassos } from './passos'
import { itemDoAlimento, useRascunho } from './rascunho'
import { useLeitura } from './usar-leitura'

const MENSAGENS = {
  'nao-reconhecido': { titulo: 'Tabela nutricional não encontrada', ajuda: 'Aproxime a câmera e deixe a tabela inteira na foto, sem reflexo.' },
  imagem: { titulo: 'A imagem não abriu', ajuda: 'O arquivo pode estar danificado ou em um formato que o navegador não lê.' },
  falha: { titulo: 'A leitura não terminou', ajuda: 'Confira a internet. A foto continua aqui.' },
  limite: { titulo: 'Limite de fotos de hoje atingido', ajuda: 'São 20 fotos por dia. Você ainda pode digitar os valores do rótulo.' },
}

export function LerRotulo() {
  const { fotoPendente, definirFotoPendente, adicionar } = useRascunho()
  const { trocar, voltar, concluir } = usePassos()
  const { leitura, tentarDeNovo } = useLeitura(fotoPendente, leitorDeFoto!.rotulo)

  if (!fotoPendente) return <Navigate to="/" replace />

  if (leitura.estado === 'pronta')
    return (
      <div className="tela">
        <Topo titulo="Confira o rótulo" acao="Cancelar" aoVoltar={voltar} />
        <FormularioDeAlimento
          inicial={leitura.resultado}
          foto={<Foto arquivo={leitura.foto} descricao="Rótulo fotografado" />}
          aoSalvar={(alimento, porcao) => {
            adicionar([itemDoAlimento(alimento, porcao, 'rotulo')])
            concluir()
          }}
        />
      </div>
    )

  return (
    <div className="tela">
      <Topo titulo="Foto do rótulo" acao="Cancelar" aoVoltar={voltar} />
      <AndamentoDaLeitura
        foto={fotoPendente}
        leitura={leitura}
        textoLendo="Lendo a tabela nutricional"
        mensagens={MENSAGENS}
        alternativa="Digitar os valores"
        aoTentarDeNovo={tentarDeNovo}
        aoTrocarFoto={definirFotoPendente}
        aoUsarAlternativa={() => trocar('/refeicao/alimento')}
      />
    </div>
  )
}
