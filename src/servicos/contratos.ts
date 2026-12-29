import type { Alimento, Unidade } from '../dominio/alimento'
import type { Macros } from '../dominio/macros'
import type { DiaDoHistorico } from '../dominio/historico'
import type { MetaRegistrada } from '../dominio/meta'
import type { Perfil, Rotina, RotinaRegistrada } from '../dominio/perfil'
import type { Refeicao } from '../dominio/refeicao'

export type Atividades = { treino: boolean; cardio: boolean }

export type AlimentoRecente = Alimento & { ultimaQuantidade: number; ultimaEmMedida: boolean }

export type Sessao = { email: string; trocandoSenha?: boolean }

export type MotivoDeRecusa = 'credenciais' | 'email-em-uso' | 'confirmar-email' | 'senha-fraca' | 'senha-igual'

export class ErroDeConta extends Error {
  constructor(readonly motivo: MotivoDeRecusa) {
    super(motivo)
  }
}

export interface ServicoDeConta {
  sessao(): Promise<Sessao | null>
  entrar(email: string, senha: string): Promise<void>
  criar(email: string, senha: string): Promise<void>
  recuperarSenha(email: string): Promise<void>
  trocarSenha(senha: string): Promise<void>
  sair(): Promise<void>
  aoMudar(avisar: () => void): () => void
}

export interface ServicoDeDados {
  perfil(): Promise<Perfil | null>
  salvarPerfil(perfil: Perfil): Promise<void>

  rotinaDoDia(dia: string): Promise<Rotina>
  salvarRotina(rotina: RotinaRegistrada): Promise<void>

  semana(inicio: string): Promise<DiaDoHistorico[]>

  refeicoesDoDia(dia: string): Promise<Refeicao[]>
  salvarRefeicao(refeicao: Refeicao): Promise<void>
  excluirRefeicao(id: string): Promise<void>

  atividadesDoDia(dia: string): Promise<Atividades>
  salvarAtividades(dia: string, atividades: Atividades): Promise<void>

  metaDoDia(dia: string): Promise<MetaRegistrada>
  salvarMeta(meta: MetaRegistrada): Promise<void>

  alimentos(): Promise<Alimento[]>
  alimentosProprios(): Promise<Alimento[]>
  alimentosRecentes(limite: number): Promise<AlimentoRecente[]>
  salvarAlimento(alimento: Alimento): Promise<void>

  salvarFoto(id: string, foto: Blob): Promise<void>
  foto(id: string): Promise<Blob | undefined>

  aoMudar(avisar: () => void): () => void
}

export type AlimentoIdentificado = { nome: string; gramas: number; estimativaPor100: Macros }

export type RotuloLido = { nome: string; marca?: string; unidade: Unidade; porcao: number; macros: Macros }

export type MotivoDeFalha = 'nao-reconhecido' | 'falha' | 'limite'

export class ErroDeLeitura extends Error {
  constructor(readonly motivo: MotivoDeFalha) {
    super(motivo)
  }
}

export interface LeitorDeFoto {
  prato(foto: Blob, sinal: AbortSignal): Promise<AlimentoIdentificado[]>
  rotulo(foto: Blob, sinal: AbortSignal): Promise<RotuloLido>
}

export type ResumoDoAparelho = { nome: string; refeicoes: number; alimentos: number }

export interface Importacao {
  resumo(): Promise<ResumoDoAparelho | null>
  trazer(): Promise<void>
}

export type Servicos = {
  conta: ServicoDeConta
  dados: ServicoDeDados
  leitorDeFoto: LeitorDeFoto | null
  importacao: Importacao | null
  temPainelDeTeste: boolean
}
