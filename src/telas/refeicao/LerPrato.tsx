import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { Topo } from '../../componentes/Topo'
import { acharPeloNome } from '../../dominio/alimento'
import { novoId } from '../../dominio/id'
import { decimal } from '../../dominio/numero'
import { dados, leitorDeFoto } from '../../servicos'
import { AndamentoDaLeitura } from './AndamentoDaLeitura'
import { usePassos } from './passos'
import { itemDoAlimento, useRascunho, type ItemDoRascunho } from './rascunho'
import { useLeitura } from './usar-leitura'

const MENSAGENS = {
  'nao-reconhecido': { titulo: 'Nenhum alimento reconhecido', ajuda: 'Tente uma foto de cima, com luz, mostrando o prato inteiro.' },
  imagem: { titulo: 'A imagem não abriu', ajuda: 'O arquivo pode estar danificado ou em um formato que o navegador não lê.' },
  falha: { titulo: 'A leitura não terminou', ajuda: 'Confira a internet. A foto continua aqui.' },
  limite: { titulo: 'Limite de fotos de hoje atingido', ajuda: 'São 20 fotos por dia. Amanhã você pode usar de novo.' },
}

async function lerPrato(foto: Blob, sinal: AbortSignal): Promise<ItemDoRascunho[]> {
  const [identificados, alimentos] = await Promise.all([leitorDeFoto!.prato(foto, sinal), dados.alimentos()])
  return identificados.map(({ nome, gramas, estimativaPor100 }) => {
    const alimento = acharPeloNome(alimentos, nome)
    if (alimento) return itemDoAlimento(alimento, gramas, 'prato', false)
    return { id: novoId(), nome, unidade: 'g', por100: estimativaPor100, texto: decimal(gramas), emMedida: false, origem: 'prato', removido: false, estimado: true }
  })
}

export function LerPrato() {
  const { fotoPendente, definirFotoPendente, adicionar } = useRascunho()
  const { trocar, voltar, concluir } = usePassos()
  const { leitura, tentarDeNovo } = useLeitura(fotoPendente, lerPrato)

  useEffect(() => {
    if (leitura.estado !== 'pronta') return
    const fotoId = novoId()
    adicionar(leitura.resultado.map((item) => ({ ...item, fotoId })), { [fotoId]: leitura.foto })
    concluir()
  }, [leitura])

  if (!fotoPendente) return <Navigate to="/" replace />

  return (
    <div className="tela">
      <Topo titulo="Foto do prato" acao="Cancelar" aoVoltar={voltar} />
      <AndamentoDaLeitura
        foto={fotoPendente}
        leitura={leitura}
        textoLendo="Identificando os alimentos"
        mensagens={MENSAGENS}
        alternativa="Buscar alimento"
        aoTentarDeNovo={tentarDeNovo}
        aoTrocarFoto={definirFotoPendente}
        aoUsarAlternativa={() => trocar('/refeicao/buscar')}
      />
    </div>
  )
}
