import type { Macros } from './macros'
import type { Medida } from './medida'
import { normalizar } from './texto'

export type Unidade = 'g' | 'ml'

export type Alimento = {
  id: string
  nome: string
  marca?: string
  unidade: Unidade
  por100: Macros
  medida?: Medida
  origem: 'taco' | 'proprio'
  arquivado?: boolean
}

export function filtrarAlimentos<T extends Pick<Alimento, 'nome' | 'marca'>>(alimentos: T[], busca: string): T[] {
  const termos = normalizar(busca).split(' ').filter(Boolean)
  const primeiro = termos[0] ?? ''
  return alimentos
    .filter((a) => {
      const palavras = normalizar(`${a.nome} ${a.marca ?? ''}`).split(' ')
      return termos.every((t) => palavras.some((p) => p.startsWith(t)))
    })
    .sort((a, b) => {
      const comecaA = normalizar(a.nome).startsWith(primeiro) ? 0 : 1
      const comecaB = normalizar(b.nome).startsWith(primeiro) ? 0 : 1
      return comecaA - comecaB || a.nome.localeCompare(b.nome, 'pt-BR')
    })
}

export function acharPeloNome(alimentos: Alimento[], nome: string): Alimento | undefined {
  const procurado = normalizar(nome)
  return alimentos.find((a) => normalizar(a.nome) === procurado)
}
