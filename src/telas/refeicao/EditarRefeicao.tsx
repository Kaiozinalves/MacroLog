import { Minus, Plus, X } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { AdicionarAlimento } from '../../componentes/AdicionarAlimento'
import { useAviso } from '../../componentes/Aviso'
import { Foto } from '../../componentes/Foto'
import { Lente } from '../../componentes/Lente'
import { LinhaDeMacros } from '../../componentes/LinhaDeMacros'
import { useVidro } from '../../componentes/vidro'
import { Topo } from '../../componentes/Topo'
import { MEDIDAS, valorNaMedida } from '../../dominio/medida'
import { macrosDaQuantidade, somar } from '../../dominio/macros'
import { decimal, inteiro, lerQuantidade } from '../../dominio/numero'
import { TIPOS_DE_REFEICAO, type Refeicao, type TipoDeRefeicao } from '../../dominio/refeicao'
import { dados, leitorDeFoto } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'
import { usePassos } from './passos'
import { quantidadeDoItem, refeicaoDoRascunho, useRascunho, type ItemDoRascunho, type Rascunho } from './rascunho'
import './editar-refeicao.css'

const PASSO = 5

export function EditarRefeicao({ rascunho }: { rascunho: Rascunho }) {
  const navegar = useNavigate()
  const avisar = useAviso()
  const { comecar } = usePassos()
  const { mudar, mudarItem } = useRascunho()
  const [erro, setErro] = useState('')
  const adicionar = useRef<HTMLDialogElement>(null)
  const descartar = useRef<HTMLDialogElement>(null)
  const rodape = useVidro<HTMLElement>()
  const pergunta = useVidro<HTMLDivElement>()

  const mantidos = rascunho.itens.filter((i) => !i.removido)
  const total = somar(mantidos.map((i) => macrosDaQuantidade(i.por100, quantidadeDoItem(i) ?? 0)))
  const fotos = [...new Set(mantidos.flatMap((i) => i.fotoId ?? []))]
  const nomeDoTipo = TIPOS_DE_REFEICAO[rascunho.tipo]

  useEffect(() => {
    if (!rascunho.itemEmFoco) return
    document.getElementById(`quantidade-${rascunho.itemEmFoco}`)?.focus()
    mudar({ itemEmFoco: undefined })
  }, [rascunho.itemEmFoco])

  const sair = () => navegar(-1)

  function alterarItem(id: string, mudanca: Partial<ItemDoRascunho>) {
    setErro('')
    mudarItem(id, mudanca)
  }

  function ajustar(item: ItemDoRascunho, direcao: 1 | -1) {
    const passo = item.emMedida ? 1 : PASSO
    const atual = lerQuantidade(item.texto) ?? 0
    const proximo = atual + direcao * passo
    if (proximo > 0) alterarItem(item.id, { texto: decimal(proximo, 2) })
  }

  function trocarMedida(item: ItemDoRascunho, emMedida: boolean) {
    const quantidade = quantidadeDoItem(item)
    alterarItem(item.id, { emMedida, texto: quantidade ? valorNaMedida({ ...item, quantidade, emMedida }) : item.texto })
  }

  async function salvar() {
    if (mantidos.length === 0) {
      return setErro(rascunho.existente ? 'Mantenha um alimento ou exclua a refeição.' : 'Adicione pelo menos um alimento.')
    }
    const semQuantidade = mantidos.find((i) => lerQuantidade(i.texto) === null)
    if (semQuantidade) {
      document.getElementById(`quantidade-${semQuantidade.id}`)?.focus()
      return setErro(`Informe a quantidade de ${semQuantidade.nome}.`)
    }
    try {
      await Promise.all(fotos.filter((id) => rascunho.fotosNovas[id]).map((id) => dados.salvarFoto(id, rascunho.fotosNovas[id])))
      await dados.salvarRefeicao(refeicaoDoRascunho(rascunho))
    } catch {
      return setErro('A refeição não foi salva. Tente de novo.')
    }
    sair()
  }

  async function excluir() {
    let original: Refeicao | undefined
    try {
      original = (await dados.refeicoesDoDia(rascunho.dia)).find((r) => r.id === rascunho.id)
      if (!original) return sair()
      await dados.excluirRefeicao(rascunho.id)
    } catch {
      return setErro('A refeição não foi excluída. Tente de novo.')
    }
    const excluida = original
    avisar({
      texto: `Refeição das ${excluida.hora} excluída.`,
      acao: { nome: 'Desfazer', executar: () => dados.salvarRefeicao(excluida).catch(() => avisar({ texto: 'A refeição não voltou. Confira a internet.' })) },
    })
    sair()
  }

  return (
    <div className="tela editar">
      <Topo
        titulo={rascunho.existente ? 'Editar refeição' : 'Nova refeição'}
        acao="Cancelar"
        aoVoltar={() => (rascunho.alterado && rascunho.itens.length > 0 ? descartar.current?.showModal() : sair())}
      />

      <main>
        {fotos.length > 0 && (
          <div className="editar-fotos">
            {fotos.map((id) => (
              <FotoDaRefeicao key={id} id={id} nova={rascunho.fotosNovas[id]} />
            ))}
          </div>
        )}

        <div className="quando">
          <label>
            Refeição
            <select value={rascunho.tipo} onChange={(e) => mudar({ tipo: e.target.value as TipoDeRefeicao })}>
              {Object.entries(TIPOS_DE_REFEICAO).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Horário
            <input type="time" required value={rascunho.hora} onChange={(e) => e.target.value && mudar({ hora: e.target.value })} />
          </label>
        </div>

        <h2>{fotos.length > 0 && !rascunho.existente ? 'Confira os gramas' : 'Alimentos'}</h2>
        <ul className="itens">
          {rascunho.itens.map((item) =>
            item.removido ? (
              <li key={item.id} className="item-removido">
                <span>
                  <s>{item.nome}</s>
                </span>
                <button aria-label={`Desfazer a remoção de ${item.nome}`} onClick={() => alterarItem(item.id, { removido: false })}>
                  Desfazer
                </button>
              </li>
            ) : (
              <Item key={item.id} item={item} aoAlterar={(m) => alterarItem(item.id, m)} aoAjustar={(d) => ajustar(item, d)} aoTrocarMedida={(m) => trocarMedida(item, m)} />
            ),
          )}
        </ul>

        <button className="botao botao-secundario" onClick={() => (leitorDeFoto ? adicionar.current?.showModal() : comecar(true).aoBuscar())}>
          <Plus size={18} weight="bold" />
          Adicionar alimento
        </button>
        {rascunho.existente && (
          <button className="excluir" onClick={excluir}>
            Excluir refeição
          </button>
        )}
      </main>

      <footer ref={rodape} className="vidro">
        {erro && <p role="alert">{erro}</p>}
        <div>
          <strong className="numero">{inteiro(total.kcal)} kcal</strong>
          <LinhaDeMacros macros={total} compacta />
        </div>
        <button className="botao" onClick={salvar}>
          Salvar {nomeDoTipo.toLowerCase()}
        </button>
      </footer>

      <AdicionarAlimento titulo="Adicionar alimento" dialogo={adicionar} {...comecar(true)} />

      <dialog ref={descartar} className="folha" aria-labelledby="titulo-descartar">
        <div ref={pergunta} className="vidro folha-conteudo folha-pergunta">
          <h2 id="titulo-descartar">{rascunho.existente ? 'Descartar as mudanças?' : 'Descartar esta refeição?'}</h2>
          <button className="botao" onClick={() => descartar.current?.close()}>
            Continuar editando
          </button>
          <button className="botao botao-secundario" onClick={sair}>
            {rascunho.existente ? 'Descartar mudanças' : 'Descartar refeição'}
          </button>
        </div>
      </dialog>
    </div>
  )
}

function FotoDaRefeicao({ id, nova }: { id: string; nova?: Blob }) {
  const guardada = useDados(() => dados.foto(id), [id])
  return <Foto arquivo={nova ?? guardada} descricao="Foto do prato" />
}

type PropsDoItem = {
  item: ItemDoRascunho
  aoAlterar: (mudanca: Partial<ItemDoRascunho>) => void
  aoAjustar: (direcao: 1 | -1) => void
  aoTrocarMedida: (emMedida: boolean) => void
}

function Item({ item, aoAlterar, aoAjustar, aoTrocarMedida }: PropsDoItem) {
  const quantidade = quantidadeDoItem(item)
  const macros = macrosDaQuantidade(item.por100, quantidade ?? 0)
  const nomes = item.medida && MEDIDAS[item.medida.tipo]
  const contagem = nomes && item.emMedida ? nomes.plural : item.unidade

  return (
    <li>
      <div className="item-nome">
        <h3>
          {item.nome}
          {item.estimado && <small>Valores estimados</small>}
        </h3>
        <button className="botao-icone" aria-label={`Remover ${item.nome}`} onClick={() => aoAlterar({ removido: true })}>
          <X size={18} />
        </button>
      </div>
      <div className="item-valores">
        <div className="quantidade" data-invalido={quantidade === null || undefined}>
          <button aria-label={`Diminuir ${item.nome}`} onClick={() => aoAjustar(-1)}>
            <Minus size={18} weight="bold" />
          </button>
          <input
            id={`quantidade-${item.id}`}
            className="numero"
            aria-label={`Quantidade de ${item.nome} em ${contagem}`}
            inputMode="decimal"
            autoComplete="off"
            value={item.texto}
            aria-invalid={quantidade === null}
            onFocus={(e) => e.target.select()}
            onChange={(e) => aoAlterar({ texto: e.target.value })}
          />
          <button aria-label={`Aumentar ${item.nome}`} onClick={() => aoAjustar(1)}>
            <Plus size={18} weight="bold" />
          </button>
        </div>
        {nomes ? (
          <fieldset className="segmentos">
            <legend className="so-leitor">Medida de {item.nome}</legend>
            <Lente ativo={item.emMedida ? 0 : 1} aoEscolher={(i) => aoTrocarMedida(i === 0)} />
            {[true, false].map((emMedida) => (
              <label key={String(emMedida)} data-opcao>
                <input
                  className="so-leitor"
                  type="radio"
                  name={`medida-${item.id}`}
                  checked={item.emMedida === emMedida}
                  onChange={() => aoTrocarMedida(emMedida)}
                />
                {emMedida ? nomes.plural : item.unidade}
              </label>
            ))}
          </fieldset>
        ) : (
          <span className="item-unidade">{item.unidade}</span>
        )}
      </div>
      <div className="item-macros">
        <strong className="numero">{inteiro(macros.kcal)} kcal</strong>
        <LinhaDeMacros macros={macros} compacta />
      </div>
      {nomes && item.medida && item.emMedida && (
        <p className="item-peso numero">
          1 {nomes.singular} = {decimal(item.medida.peso)} {item.unidade}
        </p>
      )}
    </li>
  )
}
