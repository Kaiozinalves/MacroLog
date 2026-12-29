import Dexie from 'dexie'
import { Banco, NOME_DO_PRIMEIRO_BANCO } from '../mock/banco'
import type { Importacao, ServicoDeDados } from '../contratos'

async function lerAparelho() {
  if (!(await Dexie.exists(NOME_DO_PRIMEIRO_BANCO))) return null
  const banco = new Banco(NOME_DO_PRIMEIRO_BANCO)
  try {
    const [perfil, metas, rotinas, atividades, alimentos, refeicoes] = await Promise.all([
      banco.perfis.get(1),
      banco.metas.toArray(),
      banco.rotinas.toArray(),
      banco.atividades.toArray(),
      banco.alimentos.toArray(),
      banco.refeicoes.toArray(),
    ])
    return perfil && metas.length > 0 ? { perfil, metas, rotinas, atividades, alimentos, refeicoes } : null
  } finally {
    banco.close()
  }
}

// Copia o que a versão de teste guardou no navegador. Nada é apagado do aparelho, e repetir não duplica.
export function criarImportacao(dados: ServicoDeDados): Importacao {
  return {
    async resumo() {
      const local = await lerAparelho()
      return local && { nome: local.perfil.nome, refeicoes: local.refeicoes.length, alimentos: local.alimentos.filter((a) => !a.arquivado).length }
    },
    async trazer() {
      const local = await lerAparelho()
      if (!local) throw new Error('Não há dados neste aparelho')
      for (const alimento of local.alimentos) await dados.salvarAlimento(alimento)
      for (const meta of local.metas) await dados.salvarMeta(meta)
      for (const rotina of local.rotinas) await dados.salvarRotina(rotina)
      for (const { dia, ...feitas } of local.atividades) await dados.salvarAtividades(dia, feitas)
      for (const refeicao of local.refeicoes) await dados.salvarRefeicao(refeicao)

      for (const dia of new Set(local.refeicoes.map((r) => r.data))) {
        const esperados = local.refeicoes.filter((r) => r.data === dia)
        const salvas = new Map((await dados.refeicoesDoDia(dia)).map((r) => [r.id, r.registros.length]))
        if (esperados.some((r) => salvas.get(r.id) !== r.registros.length)) throw new Error(`Refeições incompletas em ${dia}`)
      }
      // O perfil vai por último: é ele que indica que a conta está pronta.
      await dados.salvarPerfil({ nome: local.perfil.nome, objetivo: local.perfil.objetivo })
    },
  }
}
