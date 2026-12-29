import { BotaoDeVidro } from '../../componentes/BotaoDeVidro'
import { Barbell, CaretLeft, CaretRight, Check, PersonSimpleRun } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAviso } from '../../componentes/Aviso'
import { LinhaDeMacros } from '../../componentes/LinhaDeMacros'
import { dataPorExtenso, nomeDoDia, somarDias } from '../../dominio/data'
import { caloriasPelosMacros, somar, type Meta } from '../../dominio/macros'
import { descreverQuantidade } from '../../dominio/medida'
import { inteiro } from '../../dominio/numero'
import { TIPOS_DE_REFEICAO, totalDaRefeicao, type Refeicao } from '../../dominio/refeicao'
import { dados, leitorDeFoto } from '../../servicos'
import type { Atividades } from '../../servicos/contratos'
import { useDados } from '../../servicos/usar-dados'
import { useRascunho } from '../refeicao/rascunho'
import { Regua } from './Regua'
import '../../componentes/topo.css'
import './diario.css'

type Props = {
  dia: string
  hoje: string
  aoMudarDia: (dia: string) => void
}

const MACROS = [
  { chave: 'proteina', nome: 'Proteína' },
  { chave: 'carboidrato', nome: 'Carboidrato' },
  { chave: 'gordura', nome: 'Gordura' },
] as const

const ATIVIDADES = [
  { chave: 'treino', nome: 'Treino', Icone: Barbell },
  { chave: 'cardio', nome: 'Cardio', Icone: PersonSimpleRun },
] as const

export function Diario({ dia, hoje, aoMudarDia }: Props) {
  const navegar = useNavigate()
  const avisar = useAviso()
  const { abrir } = useRascunho()

  const doDia = useDados(async () => {
    const [refeicoes, atividades, meta] = await Promise.all([dados.refeicoesDoDia(dia), dados.atividadesDoDia(dia), dados.metaDoDia(dia)])
    return { refeicoes, atividades, meta }
  }, [dia])

  // A marcação aparece na hora, sem esperar o banco responder.
  const [marcadas, setMarcadas] = useState<{ dia: string; atividades: Atividades } | null>(null)
  const gravando = useRef(0)

  useEffect(() => {
    if (gravando.current === 0) setMarcadas(null)
  }, [doDia])

  function mudarAtividades(atividades: Atividades) {
    setMarcadas({ dia, atividades })
    gravando.current++
    dados
      .salvarAtividades(dia, atividades)
      .catch(() => {
        setMarcadas(null)
        avisar({ texto: 'A marcação não foi salva. Tente de novo.' })
      })
      .finally(() => gravando.current--)
  }

  return (
    <div className="tela diario com-barra">
      <header className="topo-fixo diario-data">
        <BotaoDeVidro className="botao-icone" aria-label="Dia anterior" onClick={() => aoMudarDia(somarDias(dia, -1))}>
          <CaretLeft size={22} />
        </BotaoDeVidro>
        <h1>
          {nomeDoDia(dia, hoje)} <span>{dataPorExtenso(dia)}</span>
        </h1>
        <BotaoDeVidro className="botao-icone" aria-label="Próximo dia" disabled={dia === hoje} onClick={() => aoMudarDia(somarDias(dia, 1))}>
          <CaretRight size={22} />
        </BotaoDeVidro>
      </header>

      <main>
        {doDia && (
          <Conteudo
            {...doDia}
            atividades={marcadas?.dia === dia ? marcadas.atividades : doDia.atividades}
            aoMudarAtividades={mudarAtividades}
            aoAbrirRefeicao={(refeicao) => {
              abrir(refeicao)
              navegar('/refeicao')
            }}
          />
        )}
      </main>
    </div>
  )
}

type PropsDoConteudo = {
  refeicoes: Refeicao[]
  atividades: Atividades
  meta: Meta
  aoMudarAtividades: (atividades: Atividades) => void
  aoAbrirRefeicao: (refeicao: Refeicao) => void
}

function Conteudo({ refeicoes, atividades, meta, aoMudarAtividades, aoAbrirRefeicao }: PropsDoConteudo) {
  const consumido = somar(refeicoes.map(totalDaRefeicao))
  const metaKcal = caloriasPelosMacros(meta)
  const saldo = Math.round(metaKcal - consumido.kcal)

  return (
    <>
        <section className="saldo" aria-label="Saldo do dia">
          <p className="saldo-kcal">
            <strong className="numero">{inteiro(Math.abs(saldo))}</strong> {saldo >= 0 ? 'kcal restantes' : 'kcal acima da meta'}
          </p>
          <Regua
            meta={metaKcal}
            trechos={refeicoes.map((r) => ({ id: r.id, kcal: totalDaRefeicao(r).kcal }))}
          />
          <ul className="saldo-macros numero">
            {MACROS.map(({ chave, nome }) => {
              const falta = Math.round(meta[chave] - consumido[chave])
              return (
                <li key={chave} className={chave}>
                  <span>{nome}</span>
                  <span className="barra">
                    <span style={{ width: `${Math.min(100, (consumido[chave] / meta[chave]) * 100)}%` }} />
                  </span>
                  <span className="falta">{falta > 0 ? `faltam ${falta} g` : falta === 0 ? 'na meta' : `${-falta} g acima`}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="atividades" aria-label="Atividades do dia">
          {ATIVIDADES.map(({ chave, nome, Icone }) => (
            <label key={chave}>
              <input
                type="checkbox"
                className="so-leitor"
                aria-label={`${nome} feito`}
                checked={atividades[chave]}
                onChange={(e) => aoMudarAtividades({ ...atividades, [chave]: e.target.checked })}
              />
              <Icone size={22} />
              {nome}
              <span className="marca">
                <Check size={14} weight="bold" />
              </span>
            </label>
          ))}
        </section>

        <section aria-label="Refeições">
          {refeicoes.length === 0 && (
            <p className="vazio">Nenhuma refeição neste dia. Toque em + para adicionar{leitorDeFoto ? ' por foto ou buscando um alimento' : ' um alimento'}.</p>
          )}
          {refeicoes.map((refeicao) => {
            const total = totalDaRefeicao(refeicao)
            return (
              <article key={refeicao.id} className="refeicao">
                <header>
                  <h2>
                    <button aria-label={`Editar ${TIPOS_DE_REFEICAO[refeicao.tipo].toLowerCase()} das ${refeicao.hora}`} onClick={() => aoAbrirRefeicao(refeicao)}>
                      {TIPOS_DE_REFEICAO[refeicao.tipo]}
                    </button>{' '}
                    <time className="numero">{refeicao.hora}</time>
                  </h2>
                  <strong className="numero">{inteiro(total.kcal)} kcal</strong>
                </header>
                <ul className="numero">
                  {refeicao.registros.map((r) => (
                    <li key={r.id}>
                      <span>{r.nome}</span>
                      <span>
                        {descreverQuantidade(r)}
                      </span>
                      <span>{inteiro(r.macros.kcal)}</span>
                    </li>
                  ))}
                </ul>
                <LinhaDeMacros macros={total} />
              </article>
            )
          })}
        </section>
    </>
  )
}
