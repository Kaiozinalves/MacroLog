export type Macros = {
  kcal: number
  proteina: number
  carboidrato: number
  gordura: number
}

export type Meta = Omit<Macros, 'kcal'>

const ZERO: Macros = { kcal: 0, proteina: 0, carboidrato: 0, gordura: 0 }

export function macrosDaQuantidade(por100: Macros, quantidade: number): Macros {
  const fator = quantidade / 100
  return {
    kcal: por100.kcal * fator,
    proteina: por100.proteina * fator,
    carboidrato: por100.carboidrato * fator,
    gordura: por100.gordura * fator,
  }
}

export function somar(lista: Macros[]): Macros {
  return lista.reduce(
    (total, m) => ({
      kcal: total.kcal + m.kcal,
      proteina: total.proteina + m.proteina,
      carboidrato: total.carboidrato + m.carboidrato,
      gordura: total.gordura + m.gordura,
    }),
    ZERO,
  )
}

export function caloriasPelosMacros(m: Meta): number {
  return m.proteina * 4 + m.carboidrato * 4 + m.gordura * 9
}

export function porcaoPara100(porcao: Macros, tamanho: number): Macros {
  return macrosDaQuantidade(porcao, 10000 / tamanho)
}
