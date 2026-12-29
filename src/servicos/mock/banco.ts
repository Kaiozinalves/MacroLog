import Dexie, { type Table } from 'dexie'
import type { Alimento } from '../../dominio/alimento'
import type { MetaRegistrada } from '../../dominio/meta'
import type { Perfil, RotinaRegistrada } from '../../dominio/perfil'
import type { Refeicao } from '../../dominio/refeicao'
import type { Atividades } from '../contratos'

export const NOME_DO_PRIMEIRO_BANCO = 'macros'

export class Banco extends Dexie {
  refeicoes!: Table<Refeicao, string>
  alimentos!: Table<Alimento, string>
  perfis!: Table<Perfil & { id: 1 }, number>
  rotinas!: Table<RotinaRegistrada, string>
  metas!: Table<MetaRegistrada, [string, string]>
  atividades!: Table<Atividades & { dia: string }, string>
  fotos!: Table<{ id: string; arquivo: Blob }, string>
  usoIa!: Table<{ dia: string; fotos: number }, string>

  constructor(nome: string) {
    super(nome)
    this.version(1).stores({
      refeicoes: 'id, data',
      alimentos: 'id',
      metas: '[vigenteDesde+tipoDeDia]',
      atividades: 'dia',
      fotos: 'id',
      usoIa: 'dia',
    })
    this.version(2).stores({ perfis: 'id', rotinas: 'vigenteDesde' })
  }
}
