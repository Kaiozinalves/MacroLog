import { ErroDeConta, type ServicoDeConta } from '../contratos'
import { NOME_DO_PRIMEIRO_BANCO } from './banco'

const CHAVE_DA_SESSAO = 'macros:sessao'
const CHAVE_DAS_CONTAS = 'macros:contas'

const contas = (): Record<string, string> => JSON.parse(localStorage.getItem(CHAVE_DAS_CONTAS) ?? '{}')
const normalizarEmail = (email: string) => email.trim().toLowerCase()

export function nomeDoBancoAtual(): string {
  return contas()[localStorage.getItem(CHAVE_DA_SESSAO) ?? ''] ?? NOME_DO_PRIMEIRO_BANCO
}

export function criarConta(demora = 500): ServicoDeConta {
  const ouvintes = new Set<() => void>()
  const avisar = () => ouvintes.forEach((ouvinte) => ouvinte())
  const esperar = () => new Promise((resolver) => setTimeout(resolver, demora))

  function abrirSessao(email: string) {
    localStorage.setItem(CHAVE_DA_SESSAO, email)
    avisar()
  }

  return {
    async sessao() {
      const email = localStorage.getItem(CHAVE_DA_SESSAO)
      return email ? { email } : null
    },
    // A senha é ignorada de propósito: a etapa A não guarda nem confere senhas.
    async entrar(digitado) {
      const email = normalizarEmail(digitado)
      await esperar()
      if (!contas()[email]) throw new ErroDeConta('credenciais')
      abrirSessao(email)
    },
    async criar(digitado) {
      const email = normalizarEmail(digitado)
      await esperar()
      const existentes = contas()
      if (existentes[email]) throw new ErroDeConta('email-em-uso')
      const nomeDoBanco = Object.keys(existentes).length === 0 ? NOME_DO_PRIMEIRO_BANCO : `${NOME_DO_PRIMEIRO_BANCO}-${email}`
      localStorage.setItem(CHAVE_DAS_CONTAS, JSON.stringify({ ...existentes, [email]: nomeDoBanco }))
      abrirSessao(email)
    },
    async recuperarSenha() {
      await esperar()
    },
    async trocarSenha() {
      await esperar()
    },
    async sair() {
      localStorage.removeItem(CHAVE_DA_SESSAO)
      avisar()
    },
    aoMudar(ouvinte) {
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
  }
}
