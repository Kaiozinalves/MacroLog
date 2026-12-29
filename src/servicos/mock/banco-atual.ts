import { Banco } from './banco'
import { nomeDoBancoAtual } from './conta'

const abertos = new Map<string, Banco>()

export function bancoAtual(): Banco {
  const nome = nomeDoBancoAtual()
  const banco = abertos.get(nome) ?? new Banco(nome)
  abertos.set(nome, banco)
  return banco
}
