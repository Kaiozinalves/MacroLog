import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAviso } from '../componentes/Aviso'
import { Topo } from '../componentes/Topo'
import { chaveDoDia } from '../dominio/data'
import { dados } from '../servicos'
import { bancoAtual } from '../servicos/mock/banco-atual'
import { definirResultadoDaProximaFoto, resultadoDaProximaFoto, type ResultadoDaFoto } from '../servicos/mock/leitor-de-foto'
import { carregarSemana } from './semana'
import './painel.css'

const RESULTADOS: Record<ResultadoDaFoto, string> = {
  sucesso: 'Lê a foto e devolve o exemplo',
  'nao-reconhecido': 'Não reconhece a foto',
  falha: 'Falha na leitura',
  limite: 'Limite diário atingido',
}

export default function PainelDeTeste() {
  const navegar = useNavigate()
  const avisar = useAviso()
  const [resultado, setResultado] = useState(resultadoDaProximaFoto)

  async function apagarTudo() {
    if (!confirm('Apagar perfil, metas, refeições, alimentos e fotos desta conta?')) return
    await Promise.all(bancoAtual().tables.map((tabela) => tabela.clear()))
    location.assign('/')
  }

  return (
    <div className="tela painel">
      <Topo titulo="Painel de teste" acao="Voltar" aoVoltar={() => navegar('/')} />
      <main>
        <fieldset>
          <legend>Resultado das próximas fotos</legend>
          {Object.entries(RESULTADOS).map(([valor, nome]) => (
            <label key={valor}>
              <input
                type="radio"
                name="resultado"
                checked={resultado === valor}
                onChange={() => {
                  setResultado(valor as ResultadoDaFoto)
                  definirResultadoDaProximaFoto(valor as ResultadoDaFoto)
                }}
              />
              {nome}
            </label>
          ))}
        </fieldset>
        <button
          className="botao botao-secundario"
          onClick={async () => {
            await carregarSemana(dados, chaveDoDia(new Date()))
            avisar({ texto: 'Os últimos 7 dias foram preenchidos.' })
          }}
        >
          Preencher os últimos 7 dias
        </button>
        <button className="botao botao-secundario" onClick={apagarTudo}>
          Apagar tudo
        </button>
      </main>
    </div>
  )
}
