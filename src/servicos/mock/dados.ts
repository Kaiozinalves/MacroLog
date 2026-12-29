import type { Alimento } from '../../dominio/alimento'
import { somarDias } from '../../dominio/data'
import { vigente } from '../../dominio/vigencia'
import { escolherRecentes, montarSemana } from '../consultas'
import type { ServicoDeDados } from '../contratos'
import type { Banco } from './banco'
import { ALIMENTOS_TACO } from '../taco'

export function criarDados(banco: () => Banco): ServicoDeDados {
  const ouvintes = new Set<() => void>()
  const avisar = () => ouvintes.forEach((ouvinte) => ouvinte())

  async function alimentos(): Promise<Alimento[]> {
    return [...(await banco().alimentos.filter((a) => !a.arquivado).toArray()), ...ALIMENTOS_TACO]
  }

  return {
    async refeicoesDoDia(dia) {
      const doDia = await banco().refeicoes.where('data').equals(dia).toArray()
      return doDia.sort((a, b) => a.hora.localeCompare(b.hora))
    },
    async salvarRefeicao(refeicao) {
      await banco().refeicoes.put(refeicao)
      avisar()
    },
    async excluirRefeicao(id) {
      await banco().refeicoes.delete(id)
      avisar()
    },

    async atividadesDoDia(dia) {
      const { treino, cardio } = (await banco().atividades.get(dia)) ?? { treino: false, cardio: false }
      return { treino, cardio }
    },
    async salvarAtividades(dia, atividades) {
      await banco().atividades.put({ dia, ...atividades })
      avisar()
    },

    async metaDoDia(dia) {
      const meta = vigente(await banco().metas.toArray(), dia)
      if (!meta) throw new Error('A conta ainda não tem meta')
      return meta
    },
    async salvarMeta(meta) {
      await banco().metas.put(meta)
      avisar()
    },

    async perfil() {
      const guardado = await banco().perfis.get(1)
      return guardado ? { nome: guardado.nome, objetivo: guardado.objetivo } : null
    },
    async salvarPerfil(perfil) {
      await banco().perfis.put({ id: 1, ...perfil })
      avisar()
    },

    async rotinaDoDia(dia) {
      return vigente(await banco().rotinas.toArray(), dia) ?? { treino: [], cardio: [] }
    },
    async salvarRotina(rotina) {
      await banco().rotinas.put(rotina)
      avisar()
    },

    async semana(inicio) {
      const fim = somarDias(inicio, 6)
      const [refeicoes, atividades, metas, rotinas] = await Promise.all([
        banco().refeicoes.where('data').between(inicio, fim, true, true).toArray(),
        banco().atividades.where('dia').between(inicio, fim, true, true).toArray(),
        banco().metas.toArray(),
        banco().rotinas.toArray(),
      ])
      return montarSemana(inicio, refeicoes, atividades, metas, rotinas)
    },

    alimentos,
    async alimentosProprios() {
      const proprios = await banco().alimentos.filter((a) => !a.arquivado).toArray()
      return proprios.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    },
    async alimentosRecentes(limite) {
      return escolherRecentes(await alimentos(), await banco().refeicoes.toArray(), limite)
    },
    async salvarAlimento(alimento) {
      await banco().alimentos.put(alimento)
      avisar()
    },

    async salvarFoto(id, arquivo) {
      await banco().fotos.put({ id, arquivo })
    },
    async foto(id) {
      return (await banco().fotos.get(id))?.arquivo
    },

    aoMudar(ouvinte) {
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
  }
}

// A foto continua guardada quando a refeição é excluída, para a exclusão poder ser desfeita.
export async function apagarFotosSemUso(banco: Banco) {
  await banco.transaction('rw', banco.refeicoes, banco.fotos, async () => {
    const emUso = new Set((await banco.refeicoes.toArray()).flatMap((r) => r.registros.map((i) => i.fotoId)))
    const guardadas = (await banco.fotos.toCollection().primaryKeys()) as string[]
    await banco.fotos.bulkDelete(guardadas.filter((id) => !emUso.has(id)))
  })
}
