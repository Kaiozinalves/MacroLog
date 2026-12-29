import { MagnifyingGlass, Plus } from '@phosphor-icons/react'
import { useState } from 'react'
import { Topo } from '../../componentes/Topo'
import { filtrarAlimentos, type Alimento } from '../../dominio/alimento'
import { descreverQuantidade } from '../../dominio/medida'
import { inteiro } from '../../dominio/numero'
import { dados } from '../../servicos'
import type { AlimentoRecente } from '../../servicos/contratos'
import { useDados } from '../../servicos/usar-dados'
import { usePassos } from '../refeicao/passos'
import { itemDoAlimento, useRascunho } from '../refeicao/rascunho'
import './buscar.css'

const QUANTIDADE_PADRAO = 100

export function BuscarAlimento() {
  const { adicionar } = useRascunho()
  const { trocar, voltar, concluir } = usePassos()
  const [busca, setBusca] = useState('')
  const listas = useDados(async () => {
    const [todos, recentes] = await Promise.all([dados.alimentos(), dados.alimentosRecentes(8)])
    return { todos, recentes }
  }, [])

  const termo = busca.trim()
  const encontrados = listas ? filtrarAlimentos(listas.todos, termo) : []
  const recentes = new Map(listas?.recentes.map((r) => [r.id, r]))

  function escolher(alimento: Alimento) {
    const recente = recentes.get(alimento.id)
    const item = recente
      ? itemDoAlimento(alimento, recente.ultimaQuantidade, 'manual', recente.ultimaEmMedida)
      : itemDoAlimento(alimento, alimento.medida?.peso ?? QUANTIDADE_PADRAO, 'manual')
    adicionar([item])
    concluir()
  }

  const linha = (alimento: Alimento | AlimentoRecente) => (
    <li key={alimento.id}>
      <button onClick={() => escolher(alimento)}>
        <span>
          {alimento.nome}
          {alimento.marca && ` ${alimento.marca}`}
          <small className="numero">
            {inteiro(alimento.por100.kcal)} kcal em 100 {alimento.unidade}
          </small>
        </span>
        {'ultimaQuantidade' in alimento && (
          <span className="numero ultima">
            {descreverQuantidade({ ...alimento, quantidade: alimento.ultimaQuantidade, emMedida: alimento.ultimaEmMedida })}
          </span>
        )}
      </button>
    </li>
  )

  return (
    <div className="tela buscar">
      <Topo titulo="Buscar alimento" acao="Voltar" aoVoltar={voltar} />
      <div className="buscar-campo">
        <MagnifyingGlass size={20} />
        <input
          type="search"
          aria-label="Nome do alimento"
          placeholder="Ex.: arroz, frango, banana"
          autoFocus
          autoComplete="off"
          enterKeyHint="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {listas && (
        <main>
          {!termo && listas.recentes.length > 0 && (
            <>
              <h2>Recentes</h2>
              <ul>{listas.recentes.map(linha)}</ul>
              <h2>Todos</h2>
            </>
          )}
          {encontrados.length > 0 ? <ul>{encontrados.map(linha)}</ul> : <p>Nenhum alimento com “{termo}”.</p>}
          <button className="botao botao-secundario" onClick={() => trocar('/refeicao/alimento', termo)}>
            <Plus size={18} weight="bold" />
            {encontrados.length === 0 ? `Cadastrar ${termo}` : 'Cadastrar outro alimento'}
          </button>
        </main>
      )}
    </div>
  )
}
