import type { Servicos } from '../contratos'
import { bancoAtual } from './banco-atual'
import { criarConta } from './conta'
import { apagarFotosSemUso, criarDados } from './dados'
import { criarLeitorDeFoto } from './leitor-de-foto'

export const servicos: Servicos = {
  conta: criarConta(),
  dados: criarDados(bancoAtual),
  leitorDeFoto: criarLeitorDeFoto(bancoAtual),
  importacao: null,
  temPainelDeTeste: true,
}

apagarFotosSemUso(bancoAtual()).catch(() => {})
