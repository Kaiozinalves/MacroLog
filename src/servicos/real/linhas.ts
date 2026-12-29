import type { Alimento, Unidade } from '../../dominio/alimento'
import type { Macros } from '../../dominio/macros'
import type { Medida } from '../../dominio/medida'
import type { MetaRegistrada } from '../../dominio/meta'
import type { RotinaRegistrada } from '../../dominio/perfil'
import type { Refeicao, Registro, TipoDeRefeicao } from '../../dominio/refeicao'

export type LinhaDeMeta = Macros & { vigente_desde: string; tipo_de_dia: MetaRegistrada['tipoDeDia'] }
export type LinhaDeRotina = { vigente_desde: string; treino: number[]; cardio: number[] }
export type LinhaDeAlimento = Macros & { id: string; nome: string; marca: string | null; unidade: Unidade; medida: Medida | null; arquivado: boolean }
export type LinhaDeRegistro = Macros & {
  id: string
  alimento: string | null
  nome: string
  quantidade: number
  unidade: Unidade
  medida: Medida | null
  em_medida: boolean
  origem: Registro['origem']
  estimado: boolean
}
export type LinhaDeRefeicao = { id: string; data: string; hora: string; tipo: TipoDeRefeicao; registros: LinhaDeRegistro[] }

const macrosDa = ({ kcal, proteina, carboidrato, gordura }: Macros): Macros => ({ kcal, proteina, carboidrato, gordura })

export const metaDaLinha = (l: LinhaDeMeta): MetaRegistrada => ({
  proteina: l.proteina,
  carboidrato: l.carboidrato,
  gordura: l.gordura,
  vigenteDesde: l.vigente_desde,
  tipoDeDia: l.tipo_de_dia,
})
export const linhaDaMeta = (m: MetaRegistrada) => ({
  proteina: m.proteina,
  carboidrato: m.carboidrato,
  gordura: m.gordura,
  vigente_desde: m.vigenteDesde,
  tipo_de_dia: m.tipoDeDia,
})

export const rotinaDaLinha = (l: LinhaDeRotina): RotinaRegistrada => ({ treino: l.treino, cardio: l.cardio, vigenteDesde: l.vigente_desde })
export const linhaDaRotina = (r: RotinaRegistrada): LinhaDeRotina => ({ treino: r.treino, cardio: r.cardio, vigente_desde: r.vigenteDesde })

export const alimentoDaLinha = (l: LinhaDeAlimento): Alimento => ({
  id: l.id,
  nome: l.nome,
  marca: l.marca ?? undefined,
  unidade: l.unidade,
  por100: macrosDa(l),
  medida: l.medida ?? undefined,
  origem: 'proprio',
  arquivado: l.arquivado,
})
export const linhaDoAlimento = (a: Alimento): LinhaDeAlimento => ({
  id: a.id,
  nome: a.nome,
  marca: a.marca ?? null,
  unidade: a.unidade,
  medida: a.medida ?? null,
  arquivado: a.arquivado ?? false,
  ...macrosDa(a.por100),
})

export const refeicaoDaLinha = (l: LinhaDeRefeicao): Refeicao => ({
  id: l.id,
  data: l.data,
  hora: l.hora,
  tipo: l.tipo,
  registros: l.registros.map((r) => ({
    id: r.id,
    nome: r.nome,
    quantidade: r.quantidade,
    unidade: r.unidade,
    medida: r.medida ?? undefined,
    emMedida: r.em_medida,
    macros: macrosDa(r),
    origem: r.origem,
    alimentoId: r.alimento ?? undefined,
    estimado: r.estimado,
  })),
})
