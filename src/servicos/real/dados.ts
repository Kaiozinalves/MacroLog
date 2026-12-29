import type { SupabaseClient } from '@supabase/supabase-js'
import type { Alimento } from '../../dominio/alimento'
import { somarDias } from '../../dominio/data'
import type { Perfil } from '../../dominio/perfil'
import type { Refeicao } from '../../dominio/refeicao'
import { vigente } from '../../dominio/vigencia'
import { escolherRecentes, montarSemana } from '../consultas'
import type { Atividades, ServicoDeDados } from '../contratos'
import { ALIMENTOS_TACO } from '../taco'
import {
  alimentoDaLinha,
  linhaDaMeta,
  linhaDaRotina,
  linhaDoAlimento,
  metaDaLinha,
  refeicaoDaLinha,
  rotinaDaLinha,
  type LinhaDeAlimento,
  type LinhaDeMeta,
  type LinhaDeRefeicao,
  type LinhaDeRotina,
} from './linhas'

const REFEICOES_PARA_RECENTES = 80

type Resposta = { data: unknown; error: unknown }

async function ler<T>(consulta: PromiseLike<Resposta>): Promise<T> {
  const { data, error } = await consulta
  if (error) throw error
  return data as T
}

export function criarDados(supabase: SupabaseClient): ServicoDeDados {
  const ouvintes = new Set<() => void>()

  async function gravar(consulta: PromiseLike<Resposta>) {
    await ler(consulta)
    ouvintes.forEach((ouvinte) => ouvinte())
  }

  const refeicoes = () => supabase.from('refeicoes').select('id, data, hora, tipo, registros(*)').order('posicao', { referencedTable: 'registros' })
  const metas = async () => (await ler<LinhaDeMeta[]>(supabase.from('metas').select())).map(metaDaLinha)
  const rotinas = async () => (await ler<LinhaDeRotina[]>(supabase.from('rotinas').select())).map(rotinaDaLinha)

  async function alimentosProprios(): Promise<Alimento[]> {
    const linhas = await ler<LinhaDeAlimento[]>(supabase.from('alimentos').select().eq('arquivado', false))
    return linhas.map(alimentoDaLinha).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }
  const alimentos = async () => [...(await alimentosProprios()), ...ALIMENTOS_TACO]

  async function refeicoesEntre(inicio: string, fim: string): Promise<Refeicao[]> {
    return (await ler<LinhaDeRefeicao[]>(refeicoes().gte('data', inicio).lte('data', fim).order('data').order('hora'))).map(refeicaoDaLinha)
  }

  return {
    refeicoesDoDia: (dia) => refeicoesEntre(dia, dia),
    salvarRefeicao: (refeicao) => gravar(supabase.rpc('salvar_refeicao', { refeicao_nova: refeicao })),
    excluirRefeicao: (id) => gravar(supabase.from('refeicoes').delete().eq('id', id)),

    async atividadesDoDia(dia) {
      const linha = await ler<Atividades | null>(supabase.from('atividades').select('treino, cardio').eq('dia', dia).maybeSingle())
      return linha ?? { treino: false, cardio: false }
    },
    salvarAtividades: (dia, { treino, cardio }) => gravar(supabase.from('atividades').upsert({ dia, treino, cardio }, { onConflict: 'usuario,dia' })),

    async metaDoDia(dia) {
      const meta = vigente(await metas(), dia)
      if (!meta) throw new Error('A conta ainda não tem meta')
      return meta
    },
    salvarMeta: (meta) => gravar(supabase.from('metas').upsert(linhaDaMeta(meta), { onConflict: 'usuario,vigente_desde,tipo_de_dia' })),

    perfil: () => ler<Perfil | null>(supabase.from('perfis').select('nome, objetivo').maybeSingle()),
    salvarPerfil: ({ nome, objetivo }) => gravar(supabase.from('perfis').upsert({ nome, objetivo }, { onConflict: 'usuario' })),

    async rotinaDoDia(dia) {
      return vigente(await rotinas(), dia) ?? { treino: [], cardio: [] }
    },
    salvarRotina: (rotina) => gravar(supabase.from('rotinas').upsert(linhaDaRotina(rotina), { onConflict: 'usuario,vigente_desde' })),

    async semana(inicio) {
      const fim = somarDias(inicio, 6)
      const [daSemana, atividades, todasAsMetas, todasAsRotinas] = await Promise.all([
        refeicoesEntre(inicio, fim),
        ler<(Atividades & { dia: string })[]>(supabase.from('atividades').select('dia, treino, cardio').gte('dia', inicio).lte('dia', fim)),
        metas(),
        rotinas(),
      ])
      return montarSemana(inicio, daSemana, atividades, todasAsMetas, todasAsRotinas)
    },

    alimentos,
    alimentosProprios,
    async alimentosRecentes(limite) {
      const [todos, ultimas] = await Promise.all([
        alimentos(),
        ler<LinhaDeRefeicao[]>(refeicoes().order('data', { ascending: false }).order('hora', { ascending: false }).limit(REFEICOES_PARA_RECENTES)),
      ])
      return escolherRecentes(todos, ultimas.map(refeicaoDaLinha), limite)
    },
    salvarAlimento: (alimento) => gravar(supabase.from('alimentos').upsert(linhaDoAlimento(alimento), { onConflict: 'usuario,id' })),

    // As fotos entram junto com a leitura por IA.
    async salvarFoto() {
      throw new Error('O app ainda não guarda fotos')
    },
    async foto() {
      return undefined
    },

    aoMudar(ouvinte) {
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
  }
}
