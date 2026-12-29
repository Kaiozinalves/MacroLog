export const MACROS_DO_GRAFICO = [
  { chave: 'proteina', nome: 'Proteína', curto: 'Proteína', unidade: 'g' },
  { chave: 'carboidrato', nome: 'Carboidrato', curto: 'Carbo', unidade: 'g' },
  { chave: 'gordura', nome: 'Gordura', curto: 'Gordura', unidade: 'g' },
] as const

export const MEDIDAS_DO_GRAFICO = [{ chave: 'kcal', nome: 'Calorias', curto: 'Calorias', unidade: 'kcal' }, ...MACROS_DO_GRAFICO] as const

export type MedidaDoGrafico = (typeof MEDIDAS_DO_GRAFICO)[number]
