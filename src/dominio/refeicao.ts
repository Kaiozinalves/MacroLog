import type { Unidade } from './alimento'
import type { Medida } from './medida'
import { macrosDaQuantidade, somar, type Macros } from './macros'

export const TIPOS_DE_REFEICAO = {
  cafe: 'Café da manhã',
  almoco: 'Almoço',
  lanche: 'Lanche',
  janta: 'Janta',
  ceia: 'Ceia',
} as const

export type TipoDeRefeicao = keyof typeof TIPOS_DE_REFEICAO

export type Registro = {
  id: string
  nome: string
  quantidade: number
  unidade: Unidade
  medida?: Medida
  emMedida?: boolean
  macros: Macros
  origem: 'manual' | 'prato' | 'rotulo'
  alimentoId?: string
  estimado?: boolean
  fotoId?: string
}

export type Refeicao = {
  id: string
  data: string
  hora: string
  tipo: TipoDeRefeicao
  registros: Registro[]
}

export function totalDaRefeicao(refeicao: Refeicao): Macros {
  return somar(refeicao.registros.map((r) => r.macros))
}

export function por100DoRegistro(registro: Registro): Macros {
  return macrosDaQuantidade(registro.macros, 10000 / registro.quantidade)
}

export function tipoPeloHorario(hora: number): TipoDeRefeicao {
  if (hora >= 4 && hora < 11) return 'cafe'
  if (hora >= 11 && hora < 15) return 'almoco'
  if (hora >= 15 && hora < 18) return 'lanche'
  if (hora >= 18 && hora < 22) return 'janta'
  return 'ceia'
}
