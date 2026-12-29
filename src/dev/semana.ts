import { somarDias } from '../dominio/data'
import { macrosDaQuantidade } from '../dominio/macros'
import type { Refeicao, TipoDeRefeicao } from '../dominio/refeicao'
import type { ServicoDeDados } from '../servicos/contratos'

const REFEICOES: { tipo: TipoDeRefeicao; hora: string; itens: [id: string, quantidade: number][] }[] = [
  { tipo: 'cafe', hora: '07:40', itens: [['taco-488', 100], ['taco-53', 50], ['taco-182', 90]] },
  { tipo: 'almoco', hora: '12:30', itens: [['taco-3', 180], ['taco-561', 120], ['taco-410', 150], ['taco-78', 40]] },
  { tipo: 'lanche', hora: '16:00', itens: [['taco-448', 200], ['taco-7', 40], ['taco-239', 80]] },
  { tipo: 'janta', hora: '20:10', itens: [['taco-88', 220], ['taco-377', 130], ['taco-100', 100]] },
]
const VARIACAO = [1, 0.85, 1.1, 0.95, 1.25, 0.8, 1.05]

export async function carregarSemana(dados: ServicoDeDados, hoje: string) {
  const alimentos = new Map((await dados.alimentos()).map((a) => [a.id, a]))
  for (let atras = 1; atras <= 7; atras++) {
    const dia = somarDias(hoje, -atras)
    for (const { tipo, hora, itens } of REFEICOES) {
      const id = `exemplo-${dia}-${tipo}`
      const refeicao: Refeicao = {
        id,
        data: dia,
        hora,
        tipo,
        registros: itens.map(([alimentoId, base]) => {
          const { nome, unidade, por100 } = alimentos.get(alimentoId)!
          const quantidade = Math.round((base * VARIACAO[atras - 1]) / 5) * 5
          return { id: `${id}-${alimentoId}`, alimentoId, nome, unidade, quantidade, origem: 'manual', macros: macrosDaQuantidade(por100, quantidade) }
        }),
      }
      await dados.salvarRefeicao(refeicao)
    }
    await dados.salvarAtividades(dia, { treino: atras % 3 !== 0, cardio: atras % 2 === 0 })
  }
}
