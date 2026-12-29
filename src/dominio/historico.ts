import type { MetaRegistrada } from './meta'
import { caloriasPelosMacros, somar, type Macros } from './macros'

export type DiaDoHistorico = {
  dia: string
  temRegistro: boolean
  consumido: Macros
  meta: MetaRegistrada
  feito: { treino: boolean; cardio: boolean }
  planejado: { treino: boolean; cardio: boolean }
}

export function metaComCalorias(meta: MetaRegistrada): Macros {
  const { proteina, carboidrato, gordura } = meta
  return { kcal: caloriasPelosMacros(meta), proteina, carboidrato, gordura }
}

function media(lista: Macros[]): Macros {
  const total = somar(lista)
  return {
    kcal: total.kcal / lista.length,
    proteina: total.proteina / lista.length,
    carboidrato: total.carboidrato / lista.length,
    gordura: total.gordura / lista.length,
  }
}

export function mediaDaSemana(dias: DiaDoHistorico[]) {
  const comRegistro = dias.filter((d) => d.temRegistro)
  if (comRegistro.length === 0) return null
  return {
    dias: comRegistro.length,
    consumido: media(comRegistro.map((d) => d.consumido)),
    meta: media(comRegistro.map((d) => metaComCalorias(d.meta))),
  }
}

const MACROS_DA_META = ['proteina', 'carboidrato', 'gordura'] as const

// De 0 a 1. Faltar ou passar desconta na mesma proporção, menos na proteína, em que só faltar desconta.
export function aderenciaDoDia({ consumido, meta }: DiaDoHistorico): number {
  const notas = MACROS_DA_META.map((m) => {
    if (m === 'proteina' && consumido[m] >= meta[m]) return 1
    return Math.max(0, 1 - Math.abs(consumido[m] - meta[m]) / meta[m])
  })
  return notas.reduce((total, nota) => total + nota, 0) / notas.length
}

// Hoje fica de fora porque o dia ainda não terminou.
export function aderenciaDaSemana(dias: DiaDoHistorico[], hoje: string) {
  const completos = dias.filter((d) => d.temRegistro && d.dia < hoje)
  if (completos.length === 0) return null
  return { dias: completos.length, valor: completos.reduce((total, d) => total + aderenciaDoDia(d), 0) / completos.length }
}
