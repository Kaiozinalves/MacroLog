import { BotaoDeVidro } from '../../componentes/BotaoDeVidro'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Lente } from '../../componentes/Lente'
import { dataPorExtenso, DIAS_DA_SEMANA, diaDaSemana, inicioDaSemana, intervaloDaSemana, somarDias } from '../../dominio/data'
import { aderenciaDaSemana, aderenciaDoDia, mediaDaSemana, metaComCalorias, type DiaDoHistorico } from '../../dominio/historico'
import type { Macros } from '../../dominio/macros'
import { inteiro } from '../../dominio/numero'
import { dados } from '../../servicos'
import { useDados } from '../../servicos/usar-dados'
import { GraficoDaSemana } from './GraficoDaSemana'
import { MEDIDAS_DO_GRAFICO, type MedidaDoGrafico } from './medidas'
import '../../componentes/topo.css'
import './historico.css'

const ABAS: (MedidaDoGrafico | null)[] = [null, ...MEDIDAS_DO_GRAFICO]

export function Historico({ hoje, aoAbrirDia }: { hoje: string; aoAbrirDia: (dia: string) => void }) {
  const navegar = useNavigate()
  const semanaAtual = inicioDaSemana(hoje)
  const [inicio, setInicio] = useState(semanaAtual)
  const [medida, setMedida] = useState<MedidaDoGrafico | null>(null)
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const semana = useDados(() => dados.semana(inicio), [inicio])

  function mudarSemana(semanas: number) {
    setInicio(somarDias(inicio, semanas * 7))
    setEscolhido(null)
  }

  const dia = semana?.find((d) => d.dia === escolhido)

  return (
    <div className="tela historico com-barra">
      <header className="topo-fixo historico-semana">
        <BotaoDeVidro className="botao-icone" aria-label="Semana anterior" onClick={() => mudarSemana(-1)}>
          <CaretLeft size={22} />
        </BotaoDeVidro>
        <h1>{inicio === semanaAtual ? 'Esta semana' : intervaloDaSemana(inicio)}</h1>
        <BotaoDeVidro className="botao-icone" aria-label="Próxima semana" disabled={inicio === semanaAtual} onClick={() => mudarSemana(1)}>
          <CaretRight size={22} />
        </BotaoDeVidro>
      </header>

      <main>
        <fieldset className="segmentos">
          <legend className="so-leitor">Medida do gráfico</legend>
          <Lente ativo={ABAS.indexOf(medida)} aoEscolher={(i) => setMedida(ABAS[i])} />
          {ABAS.map((m) => (
            <label key={m?.chave ?? 'todos'} data-opcao>
              <input className="so-leitor" type="radio" name="medida" checked={medida === m} onChange={() => setMedida(m)} />
              {m?.curto ?? 'Todos'}
            </label>
          ))}
        </fieldset>

        {semana && (
          <>
            <GraficoDaSemana
              semana={semana}
              hoje={hoje}
              medida={medida}
              escolhido={escolhido}
              aoEscolher={(d) => setEscolhido(d === escolhido ? null : d)}
            />
            {dia ? (
              <section className="resumo">
                <h2>
                  {DIAS_DA_SEMANA[diaDaSemana(dia.dia)]}, {dataPorExtenso(dia.dia)}
                </h2>
                {dia.temRegistro && (
                  <Aderencia valor={aderenciaDoDia(dia)} detalhe={dia.dia === hoje ? 'Até agora' : 'Neste dia'} />
                )}
                <Resumo consumido={dia.consumido} meta={metaComCalorias(dia.meta)} />
                <button
                  className="botao botao-secundario"
                  onClick={() => {
                    aoAbrirDia(dia.dia)
                    navegar('/')
                  }}
                >
                  Abrir no diário
                </button>
              </section>
            ) : (
              <MediaDaSemana semana={semana} hoje={hoje} />
            )}
            <AtividadesDaSemana semana={semana} hoje={hoje} />
          </>
        )}
      </main>
    </div>
  )
}

function MediaDaSemana({ semana, hoje }: { semana: DiaDoHistorico[]; hoje: string }) {
  const aderencia = aderenciaDaSemana(semana, hoje)
  const media = mediaDaSemana(semana)
  if (!media) return <p className="historico-vazio">Nenhuma refeição registrada nesta semana.</p>
  return (
    <section className="resumo">
      {aderencia && <Aderencia valor={aderencia.valor} detalhe={`Em ${aderencia.dias} ${aderencia.dias === 1 ? 'dia' : 'dias'}${semana.some((d) => d.dia === hoje) ? ', sem contar hoje' : ''}`} />}
      <h2>
        Média por dia <span>{media.dias === 1 ? '1 dia com registro' : `${media.dias} dias com registro`}</span>
      </h2>
      <Resumo consumido={media.consumido} meta={media.meta} />
    </section>
  )
}

function Aderencia({ valor, detalhe }: { valor: number; detalhe: string }) {
  return (
    <div className="aderencia">
      <p>
        <strong className="numero">{inteiro(valor * 100)}%</strong> de aderência à dieta
      </p>
      <p>{detalhe}. Faltar ou passar da meta desconta, mas proteína a mais não.</p>
    </div>
  )
}

function Resumo({ consumido, meta }: { consumido: Macros; meta: Macros }) {
  return (
    <table className="numero">
      <thead className="so-leitor">
        <tr>
          <th>Medida</th>
          <th>Consumido</th>
          <th>Meta</th>
        </tr>
      </thead>
      <tbody>
        {MEDIDAS_DO_GRAFICO.map(({ chave, nome, unidade }) => (
          <tr key={chave} className={chave}>
            <th scope="row">{nome}</th>
            <td>
              {inteiro(consumido[chave])} {unidade}
            </td>
            <td>
              meta {inteiro(meta[chave])} {unidade}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const ATIVIDADES = [
  { chave: 'treino', nome: 'Treinos' },
  { chave: 'cardio', nome: 'Cardios' },
] as const

function AtividadesDaSemana({ semana, hoje }: { semana: DiaDoHistorico[]; hoje: string }) {
  return (
    <section className="historico-atividades">
      <h2>Treino e cardio</h2>
      {ATIVIDADES.map(({ chave, nome }) => {
        const feitos = semana.filter((d) => d.feito[chave]).length
        const planejados = semana.filter((d) => d.planejado[chave]).length
        return (
          <div key={chave}>
            <p>
              {nome}
              <span className="numero">
                {feitos} {feitos === 1 ? 'feito' : 'feitos'}, {planejados} {planejados === 1 ? 'planejado' : 'planejados'}
              </span>
            </p>
            <ul>
              {semana.map((d, i) => {
                const estado = d.feito[chave] ? 'feito' : d.planejado[chave] ? (d.dia < hoje ? 'não feito' : 'planejado') : 'sem plano'
                return (
                  <li key={d.dia} data-feito={d.feito[chave] || undefined} data-planejado={d.planejado[chave] || undefined}>
                    <span className="so-leitor">
                      {DIAS_DA_SEMANA[i]}: {estado}
                    </span>
                    <span aria-hidden="true">{DIAS_DA_SEMANA[i][0]}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
      <p className="legenda" aria-hidden="true">
        <i data-feito /> feito <i data-planejado /> planejado
      </p>
    </section>
  )
}
