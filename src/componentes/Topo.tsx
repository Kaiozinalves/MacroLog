import { BotaoDeVidro } from './BotaoDeVidro'
import './topo.css'

export function Topo({ titulo, acao, aoVoltar }: { titulo: string; acao: 'Voltar' | 'Cancelar'; aoVoltar: () => void }) {
  return (
    <header className="topo topo-fixo">
      <BotaoDeVidro onClick={aoVoltar}>{acao}</BotaoDeVidro>
      <h1>{titulo}</h1>
    </header>
  )
}
