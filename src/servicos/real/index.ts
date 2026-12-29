import type { Servicos } from '../contratos'
import { supabase } from './cliente'
import { criarConta } from './conta'
import { criarDados } from './dados'
import { criarImportacao } from './importacao'

const dados = criarDados(supabase)

export const servicos: Servicos = {
  conta: criarConta(supabase),
  dados,
  leitorDeFoto: null,
  importacao: criarImportacao(dados),
  temPainelDeTeste: false,
}
