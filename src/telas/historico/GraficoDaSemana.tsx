import { DIAS_DA_SEMANA } from '../../dominio/data'
import { metaComCalorias, type DiaDoHistorico } from '../../dominio/historico'
import { inteiro } from '../../dominio/numero'
import { MACROS_DO_GRAFICO, type MedidaDoGrafico } from './medidas'

type Props = {
  semana: DiaDoHistorico[]
  hoje: string
  medida: MedidaDoGrafico | null
  escolhido: string | null
  aoEscolher: (dia: string) => void
}

// Sem medida escolhida, mostra os três macros juntos, em % da meta de cada um.
export function GraficoDaSemana({ semana, hoje, medida, escolhido, aoEscolher }: Props) {
  const unidade = medida?.unidade ?? '%'
  const colunas = semana.map((d) => {
    const meta = metaComCalorias(d.meta)
    return {
      dia: d.dia,
      meta: medida ? meta[medida.chave] : 100,
      barras: medida
        ? [{ chave: medida.chave, nome: medida.nome, valor: d.consumido[medida.chave] }]
        : MACROS_DO_GRAFICO.map(({ chave, nome }) => ({ chave, nome, valor: (d.consumido[chave] / meta[chave]) * 100 })),
    }
  })
  const teto = Math.max(...colunas.flatMap((c) => [c.meta, ...c.barras.map((b) => b.valor)])) * 1.05
  const altura = (valor: number) => `${(valor / teto) * 100}%`

  return (
    <div className="grafico" role="group" aria-label={`${medida?.nome ?? 'Macros em % da meta'} por dia`}>
      <div className="grafico-legenda numero">
        {!medida && (
          <ul>
            {MACROS_DO_GRAFICO.map(({ chave, curto }) => (
              <li key={chave} className={chave}>
                {curto}
              </li>
            ))}
          </ul>
        )}
        <p>
          <i aria-hidden="true" /> {medida ? `meta ${inteiro(colunas[6].meta)} ${unidade}` : '100% da meta'}
        </p>
      </div>
      <div className="grafico-dias">
        {colunas.map((c, i) => (
          <button
            key={c.dia}
            disabled={c.dia > hoje}
            aria-pressed={c.dia === escolhido}
            aria-label={`${DIAS_DA_SEMANA[i]}: ${
              medida
                ? `${inteiro(c.barras[0].valor)} de ${inteiro(c.meta)} ${unidade}`
                : c.barras.map((b) => `${b.nome} ${inteiro(b.valor)}%`).join(', ')
            }`}
            onClick={() => aoEscolher(c.dia)}
          >
            <span className="grafico-coluna" data-juntas={!medida || undefined}>
              {c.barras.map((b) => (
                <span key={b.chave} className={`grafico-barra ${b.chave}`} style={{ height: altura(b.valor) }} />
              ))}
              <span className="grafico-linha" style={{ bottom: altura(c.meta) }} />
            </span>
            <span className="grafico-dia">{c.dia === hoje ? 'Hoje' : DIAS_DA_SEMANA[i].slice(0, 3)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
