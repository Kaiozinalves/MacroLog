import type { Alimento } from '../dominio/alimento'
import { diaDaSemana, somarDias } from '../dominio/data'
import type { DiaDoHistorico } from '../dominio/historico'
import { somar } from '../dominio/macros'
import type { MetaRegistrada } from '../dominio/meta'
import type { RotinaRegistrada } from '../dominio/perfil'
import { totalDaRefeicao, type Refeicao } from '../dominio/refeicao'
import { vigente } from '../dominio/vigencia'
import type { AlimentoRecente, Atividades } from './contratos'

export function montarSemana(
  inicio: string,
  refeicoes: Refeicao[],
  atividades: (Atividades & { dia: string })[],
  metas: MetaRegistrada[],
  rotinas: RotinaRegistrada[],
): DiaDoHistorico[] {
  return Array.from({ length: 7 }, (_, i) => {
    const dia = somarDias(inicio, i)
    const doDia = refeicoes.filter((r) => r.data === dia)
    const meta = vigente(metas, dia)
    if (!meta) throw new Error('A conta ainda não tem meta')
    const rotina = vigente(rotinas, dia)
    const feito = atividades.find((a) => a.dia === dia)
    return {
      dia,
      meta,
      temRegistro: doDia.length > 0,
      consumido: somar(doDia.map(totalDaRefeicao)),
      feito: { treino: feito?.treino ?? false, cardio: feito?.cardio ?? false },
      planejado: {
        treino: rotina?.treino.includes(diaDaSemana(dia)) ?? false,
        cardio: rotina?.cardio.includes(diaDaSemana(dia)) ?? false,
      },
    }
  })
}

export function escolherRecentes(alimentos: Alimento[], refeicoes: Refeicao[], limite: number): AlimentoRecente[] {
  const porId = new Map(alimentos.map((a) => [a.id, a]))
  const daMaisNova = refeicoes.toSorted((a, b) => `${b.data} ${b.hora}`.localeCompare(`${a.data} ${a.hora}`))
  const recentes = new Map<string, AlimentoRecente>()
  for (const registro of daMaisNova.flatMap((r) => r.registros)) {
    const alimento = registro.alimentoId && porId.get(registro.alimentoId)
    if (!alimento || recentes.has(alimento.id)) continue
    recentes.set(alimento.id, { ...alimento, ultimaQuantidade: registro.quantidade, ultimaEmMedida: Boolean(registro.emMedida && alimento.medida) })
    if (recentes.size === limite) break
  }
  return [...recentes.values()]
}
