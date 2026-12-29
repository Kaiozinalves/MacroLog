import type { Unidade } from './alimento'
import { decimal } from './numero'

export const MEDIDAS = {
  unidade: { singular: 'unidade', plural: 'unidades' },
  fatia: { singular: 'fatia', plural: 'fatias' },
  colher: { singular: 'colher', plural: 'colheres' },
  scoop: { singular: 'scoop', plural: 'scoops' },
  pote: { singular: 'pote', plural: 'potes' },
} as const

export type TipoDeMedida = keyof typeof MEDIDAS

export type Medida = { tipo: TipoDeMedida; peso: number }

type Quantificado = { quantidade: number; unidade: Unidade; medida?: Medida; emMedida?: boolean }

// A quantidade é sempre guardada em g ou ml; a medida só muda como ela é digitada e mostrada.
export function valorNaMedida({ quantidade, medida, emMedida }: Quantificado): string {
  return medida && emMedida ? decimal(quantidade / medida.peso, 2) : decimal(quantidade)
}

export function descreverQuantidade(q: Quantificado): string {
  const valor = valorNaMedida(q)
  if (!q.medida || !q.emMedida) return `${valor} ${q.unidade}`
  const { singular, plural } = MEDIDAS[q.medida.tipo]
  return `${valor} ${q.quantidade / q.medida.peso < 2 ? singular : plural}`
}
